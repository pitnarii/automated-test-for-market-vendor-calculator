// Market Vendor Calculator: core logic (FR-01 to FR-07)
// Money is kept in satang (1 THB = 100 satang) and weights in thousandths,
// using BigInt, so there are no floating-point errors (e.g. 0.1 * 3 = 0.30).

export const LIMITS = {
  PRICE_MIN: 1n,          // 0.01 THB (in satang)
  PRICE_MAX: 999999n,     // 9,999.99 THB
  WEIGHT_MIN: 1n,         // 0.001 (in thousandths)
  WEIGHT_MAX: 100000n,    // 100.000
  NUMBER_MAX: 999999999n, // 9,999,999.99: largest number in the basic calculator (FR-01)
  BILL_MAX: 99999999n,    // 999,999.99 THB: largest bill total (FR-03)
  MAX_ITEMS: 50,          // items per bill (FR-03)
};

export class CalcError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Reads text such as "1,234.5" into a BigInt scaled by 10^decimals.
// Rejects empty input, non-numbers and too many decimal places.
export function parseFixed(input, decimals, label) {
  const s = String(input ?? "").trim().replace(/,/g, "");
  if (s === "") throw new CalcError("EMPTY", `Please enter ${label}`);
  if (!/^-?\d+(\.\d+)?$/.test(s)) throw new CalcError("NOT_A_NUMBER", `${cap(label)} must be a number`);
  const neg = s.startsWith("-");
  const [whole, frac = ""] = (neg ? s.slice(1) : s).split(".");
  if (frac.length > decimals) {
    throw new CalcError("TOO_MANY_DECIMALS", `${cap(label)} can have at most ${decimals} decimal places`);
  }
  const scaled = BigInt(whole + frac.padEnd(decimals, "0"));
  return neg ? -scaled : scaled;
}

// n / d rounded half away from zero (2.005 -> 2.01, -2.005 -> -2.01). d must be > 0.
function divRound(n, d) {
  const neg = n < 0n;
  const a = neg ? -n : n;
  const q = (a * 2n + d) / (2n * d);
  return neg ? -q : q;
}

// Satang (BigInt) -> "1,234.50"
export function formatMoney(satang) {
  const neg = satang < 0n;
  const a = neg ? -satang : satang;
  const baht = (a / 100n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${neg ? "-" : ""}${baht}.${(a % 100n).toString().padStart(2, "0")}`;
}

// ---------- FR-01: basic arithmetic ----------
// Inputs up to 2 decimal places; result rounded half up to 2 decimal places.
export function calculate(a, op, b) {
  const x = parseFixed(a, 2, "first number");
  const y = parseFixed(b, 2, "second number");
  for (const v of [x, y]) {
    if (v > LIMITS.NUMBER_MAX || v < -LIMITS.NUMBER_MAX) {
      throw new CalcError("NUMBER_TOO_LARGE", "Numbers must be between -9,999,999.99 and 9,999,999.99");
    }
  }
  let r;
  switch (op) {
    case "+": r = x + y; break;
    case "-": r = x - y; break;
    case "*": r = divRound(x * y, 100n); break;
    case "/":
      if (y === 0n) throw new CalcError("DIVIDE_BY_ZERO", "Cannot divide by zero");
      r = y < 0n ? divRound(-x * 100n, -y) : divRound(x * 100n, y);
      break;
    default: throw new CalcError("UNKNOWN_OPERATOR", `Unknown operator: ${op}`);
  }
  return formatMoney(r);
}

// ---------- FR-02: item price = unit price x weight/quantity ----------
export function itemPriceSatang(price, weight) {
  const p = parseFixed(price, 2, "unit price");
  const w = parseFixed(weight, 3, "weight");
  if (p < LIMITS.PRICE_MIN) throw new CalcError("PRICE_TOO_LOW", "Unit price must be greater than 0");
  if (p > LIMITS.PRICE_MAX) throw new CalcError("PRICE_TOO_HIGH", "Unit price cannot be more than 9,999.99");
  if (w < LIMITS.WEIGHT_MIN) throw new CalcError("WEIGHT_TOO_LOW", "Weight must be greater than 0");
  if (w > LIMITS.WEIGHT_MAX) throw new CalcError("WEIGHT_TOO_HIGH", "Weight cannot be more than 100.000");
  // p is in satang, w in thousandths, so p*w / 1000 is satang
  return divRound(p * w, 1000n);
}

export function itemPrice(price, weight) {
  return formatMoney(itemPriceSatang(price, weight));
}

// ---------- FR-03 to FR-07: the bill ----------
export class Bill {
  constructor() {
    this.items = [];
    this.nextId = 1;
  }

  // FR-03: add an item to the running total
  addItem(price, weight) {
    if (this.items.length >= LIMITS.MAX_ITEMS) {
      throw new CalcError("TOO_MANY_ITEMS", `A bill can have at most ${LIMITS.MAX_ITEMS} items`);
    }
    const amount = itemPriceSatang(price, weight);
    if (amount === 0n) {
      throw new CalcError("ITEM_ZERO", "Item price rounds to 0.00 and cannot be added");
    }
    if (this.totalSatang() + amount > LIMITS.BILL_MAX) {
      throw new CalcError("BILL_TOO_HIGH", "Bill total cannot be more than 999,999.99");
    }
    const item = {
      id: this.nextId++,
      price: String(price).trim(),
      weight: String(weight).trim(),
      amount,
    };
    this.items.push(item);
    return item;
  }

  // FR-04: remove one item without clearing the bill
  removeItem(id) {
    const i = this.items.findIndex((it) => it.id === id);
    if (i === -1) throw new CalcError("ITEM_NOT_FOUND", "Item not found");
    this.items.splice(i, 1);
  }

  totalSatang() {
    return this.items.reduce((sum, it) => sum + it.amount, 0n);
  }

  total() {
    return formatMoney(this.totalSatang());
  }

  // FR-05 and FR-06: change due, or a warning if the amount paid is too low
  change(paid) {
    if (this.items.length === 0) throw new CalcError("BILL_EMPTY", "Add at least one item before payment");
    const p = parseFixed(paid, 2, "amount paid");
    const t = this.totalSatang();
    if (p < t) {
      throw new CalcError("INSUFFICIENT", `Insufficient amount: ${formatMoney(t - p)} more needed`);
    }
    return formatMoney(p - t);
  }

  // FR-07: cancel the whole bill
  cancel() {
    this.items = [];
  }
}
