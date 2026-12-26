# Market Vendor Calculator

A small program for practising test case design and test automation.

| File | What it is |
|---|---|
| `index.html` | The app. Open it in a browser (no install needed). |
| `calculator.js` | The calculation logic (FR-01 to FR-07), used by the app and the tests. |
| `calculator.test.js` | 44 automated tests, named with the FR-02 test case IDs. |
| `package.json` | Tells Node to treat the `.js` files as modules. |

## Run the automated tests
Needs Node.js 18 or newer. No packages to install.

```
node --test
```

## Functional requirements built in

| ID | Requirement |
|---|---|
| FR-01 | Add, subtract, multiply and divide numbers with up to 2 decimal places |
| FR-02 | Item price = unit price × weight or quantity |
| FR-03 | Add items to one running total for a customer |
| FR-04 | Remove one item without clearing the bill |
| FR-05 | Calculate change from the amount paid |
| FR-06 | Warn when the amount paid is less than the total |
| FR-07 | Clear the current entry; cancel the whole bill (with confirmation) |

## Rules and limits

| Rule | Value |
|---|---|
| Unit price | 0.01 – 9,999.99 THB, up to 2 decimal places |
| Weight / quantity | 0.001 – 100.000, up to 3 decimal places |
| Rounding | Half up to 2 decimal places (2.005 → 2.01; negatives round away from zero) |
| Commas | Accepted as thousands separators (9,999.99) |
| Leading zeros | Accepted (007 = 7) |
| Item price of 0.00 | Can be calculated, but cannot be added to the bill |
| Items per bill | Up to 50 |
| Bill total | Up to 999,999.99 THB |
| Basic calculator numbers | -9,999,999.99 to 9,999,999.99, up to 2 decimals |
| Pressing "= Price" again | Recalculates the same inputs (same result) |

## Error messages

| Code | Message |
|---|---|
| EMPTY | Please enter unit price / weight / amount paid |
| NOT_A_NUMBER | Unit price must be a number (also for "abc", "1..5") |
| TOO_MANY_DECIMALS | Weight can have at most 3 decimal places |
| PRICE_TOO_LOW | Unit price must be greater than 0 |
| PRICE_TOO_HIGH | Unit price cannot be more than 9,999.99 |
| WEIGHT_TOO_LOW | Weight must be greater than 0 |
| WEIGHT_TOO_HIGH | Weight cannot be more than 100.000 |
| ITEM_ZERO | Item price rounds to 0.00 and cannot be added |
| TOO_MANY_ITEMS | A bill can have at most 50 items |
| BILL_TOO_HIGH | Bill total cannot be more than 999,999.99 |
| BILL_EMPTY | Add at least one item before payment |
| INSUFFICIENT | Insufficient amount: 17.50 more needed |
| DIVIDE_BY_ZERO | Cannot divide by zero |
| NUMBER_TOO_LARGE | Numbers must be between -9,999,999.99 and 9,999,999.99 |

## For UI automation (Playwright, Cypress, Robot Framework)
Every control has a `data-testid`: `unit-price`, `weight`, `calc-price`, `add-item`, `item-price`,
`entry-error`, `clear-entry`, `total`, `item-count`, `items`, `item-1`…, `remove-item-1`…,
`cancel-bill`, `confirm-cancel-yes`, `confirm-cancel-no`, `amount-paid`, `pay`, `change`,
`pay-error`, `next-customer`, `tab-bill`, `tab-basic`, `num-a`, `operator`, `num-b`, `equals`,
`calc-result`, `calc-error`, `clear-basic`.
