"use strict";

const crypto = require("node:crypto");

function cleanText(value, maxLength) {
  if (typeof value !== "string") return "";
  return value.replace(/[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F]/g, "")
    .replace(/\\s+/g, " ").trim().slice(0, maxLength);
}
function makePlayerId() {
  const part = () => crypto.randomBytes(3).toString("hex").toUpperCase();
  return "HXH-" + part() + "-" + part();
}
function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}
function publicPlayer(player) {
  return { playerId: player.playerId, displayName: player.displayName, createdAt: player.createdAt };
}

module.exports = { cleanText, makePlayerId, hashToken, publicPlayer };
