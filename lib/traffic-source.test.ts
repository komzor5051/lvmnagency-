import assert from "node:assert/strict";
import test from "node:test";
import { classifyTraffic } from "./traffic-source";

test("utm_source от ChatGPT — канал ai", () => {
  const r = classifyTraffic({ search: "?utm_source=chatgpt.com", referrer: "https://chatgpt.com/" });
  assert.equal(r.channel, "ai");
  assert.equal(r.source, "chatgpt.com");
});

test("свои метки и чужие utm не меняются", () => {
  assert.equal(classifyTraffic({ search: "?utm_source=ig" }).channel, "social");
  assert.equal(classifyTraffic({ search: "?utm_source=partner" }).channel, "referral");
});
