import test from "node:test";
import assert from "node:assert/strict";
import { offerAt } from "./neiroseti";

const at = (iso: string) => offerAt(new Date(iso));

test("pre-order price holds through 31 December Moscow time", () => {
  assert.deepEqual(at("2026-12-31T23:59:59+03:00"), { presale: true, started: false, ended: false, price: "5 000 ₽" });
});

test("full price starts at Moscow midnight on 1 January", () => {
  assert.deepEqual(at("2027-01-01T00:00:00+03:00"), { presale: false, started: false, ended: false, price: "12 000 ₽" });
});

test("the course counts as started from 3 January Moscow time", () => {
  assert.equal(at("2027-01-02T23:59:59+03:00").started, false);
  assert.equal(at("2027-01-03T00:00:00+03:00").started, true);
});

test("the holiday cohort ends after 9 January Moscow time", () => {
  assert.equal(at("2027-01-09T23:59:59+03:00").ended, false);
  assert.equal(at("2027-01-10T00:00:00+03:00").ended, true);
});
