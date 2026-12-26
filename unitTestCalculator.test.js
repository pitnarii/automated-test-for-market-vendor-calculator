import { test } from "node:test";
import assert from "node:assert/strict";
import { itemPrice } from "./calculator.js";

/* In this repository we will focus only on FR-02 (Item Price Calculation) Unit testing */

// FR-02 Happy path test

const forHappCaseItems = [
    { id: "TC-FR02-HP-01", price: "45.00", qty: "1.5", expected: "67.50" },
    { id: "TC-FR02-HP-02", price: "20.00", qty: "3", expected: "60.00" },
    { id: "TC-FR02-HP-03", price: "12.50", qty: "2", expected: "25.00" },
    { id: "TC-FR02-HP-04", price: "12.50", qty: "1.25", expected: "15.63" },
    { id: "TC-FR02-HP-05", price: "45.00", qty: "1.234", expected: "55.53" },
    { id: "TC-FR02-HP-06", price: "0.10", qty: "3", expected: "0.30" },
];

for (const { id, price, qty, expected } of forHappCaseItems) {
    test(`${id}: ${price} x ${qty} = ${expected}`, () => {
        assert.equal(itemPrice(price, qty), expected)
    });
}

// FR-02 Boundary Case

const forEdgeCaseItems = [
    { id: 'TC-FR02-BC-02', price: '45.00', qty: '0.001', expected: '0.05' },
    { id: 'TC-FR02-BC-03', price: '45.00', qty: '100.000', expected: '4,500.00' },
    { id: 'TC-FR02-BC-06', price: '0.01', qty: '1', expected: '0.01' },
    { id: 'TC-FR02-BC-07', price: '9,999.99', qty: '1', expected: '9,999.99' },
    { id: 'TC-FR02-BC-09', price: '9,999.99', qty: '100.000', expected: '999,999.00' },
    { id: 'TC-FR02-BC-10', price: '1.00', qty: '2.004', expected: '2.00' },
    { id: 'TC-FR02-BC-11', price: '1.00', qty: '2.005', expected: '2.01' },
    { id: 'TC-FR02-BC-12', price: '1.00', qty: '1.005', expected: '1.01' },
    { id: 'TC-FR02-BC-13', price: '1.01', qty: '0.001', expected: '0.00' },
]

for (const { id, price, qty, expected } of forEdgeCaseItems) {
    test(`${id}: ${price} x ${qty} = ${expected}`, () => {
        assert.equal(itemPrice(price, qty), expected)
    });
}

// FR-02 Error Case

const forErrorItems = [
    { id: "TC-FR02-BC-01", price: "45.00", qty: "0", expected: "WEIGHT_TOO_LOW" },
    { id: "TC-FR02-BC-04", price: "45.00", qty: "100.001", expected: "WEIGHT_TOO_HIGH" },
    { id: "TC-FR02-BC-05", price: "0.00", qty: "2", expected: "PRICE_TOO_LOW" },
    { id: "TC-FR02-BC-08", price: "10,000.00", qty: "1", expected: "PRICE_TOO_HIGH" },
    { id: "TC-FR02-EC-01", price: "45.00", qty: "-1", expected: "WEIGHT_TOO_LOW" },
    { id: "TC-FR02-EC-02", price: "-5.00", qty: "2", expected: "PRICE_TOO_LOW" },
    { id: "TC-FR02-EC-03", price: "45.00", qty: "1.2345", expected: "TOO_MANY_DECIMALS" },
    { id: "TC-FR02-EC-04", price: "12.345", qty: "2", expected: "TOO_MANY_DECIMALS" },
    { id: "TC-FR02-EC-05", price: "45.00", qty: "", expected: "EMPTY" },
    { id: "TC-FR02-EC-06", price: "", qty: "2", expected: "EMPTY" },
    { id: "TC-FR02-EC-07", price: "45.00", qty: "abc", expected: "NOT_A_NUMBER" },
    { id: "TC-FR02-EC-08", price: "abc", qty: "2", expected: "NOT_A_NUMBER" },
    { id: "TC-FR02-EC-09", price: "45.00", qty: "1..5", expected: "NOT_A_NUMBER" }
]

// ใช้ throws แทน equal 
for (const { id, price, qty, expected } of forErrorItems) {
    test(`${id}: ${price || "(blank)"} x ${qty || "(blank)"} is rejected (${expected})`, () => {
        assert.throws(() => itemPrice(price, qty), (err) => err.code === expected);
    });
}