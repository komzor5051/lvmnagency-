import test from "node:test";
import assert from "node:assert/strict";
import { offerAt } from "./neiroseti";

test("pre-order price holds through 31 December Moscow time", () => {
  assert.deepEqual(offerAt(new Date("2026-12-31T23:59:59+03:00")), { presale: true, price: "5 000 ₽" });
});

test("full price starts at Moscow midnight on 1 January", () => {
  assert.deepEqual(offerAt(new Date("2027-01-01T00:00:00+03:00")), { presale: false, price: "12 000 ₽" });
});
