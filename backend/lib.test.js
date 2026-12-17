"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { cleanText, makePlayerId, hashToken, publicPlayer } = require("./lib");

test("cleanText rejects non-strings and removes control characters", () => {
  assert.equal(cleanText(null, 20), "");
  assert.equal(cleanText("  hello\\u0000  world\\n", 30), "hello world");
});

test("cleanText normalizes whitespace and enforces maximum length", () => {
  assert.equal(cleanText("  two   words  ", 20), "two words");
  assert.equal(cleanText("abcdefghijkl", 5), "abcde");
});

test("player IDs use the expected public format", () => {
  const id = makePlayerId();
  assert.match(id, /^HXH-[A-F0-9]{6}-[A-F0-9]{6}$/);
  assert.notEqual(id, makePlayerId());
});

test("tokens are stored as one-way SHA-256 hashes", () => {
  const digest = hashToken("sample-private-token");
  assert.match(digest, /^[a-f0-9]{64}$/);
  assert.notEqual(digest, "sample-private-token");
  assert.equal(hashToken("sample-private-token"), digest);
});

test("publicPlayer never exposes the token hash", () => {
  const safe = publicPlayer({ playerId: "HXH-ABCDEF-123456", displayName: "Player", createdAt: "today", tokenHash: "secret" });
  assert.deepEqual(Object.keys(safe).sort(), ["createdAt", "displayName", "playerId"]);
});
