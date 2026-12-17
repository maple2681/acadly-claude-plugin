#!/usr/bin/env node
// Acadly for Claude Desktop — forwards MCP messages (stdio) to the Acadly app on this Mac.
// No dependencies. The Acadly app serves MCP at http://127.0.0.1:7438/mcp with a bearer token.
const http = require("http");
const readline = require("readline");

const TOKEN = process.env.ACADLY_TOKEN || "";
const URL = { host: "127.0.0.1", port: Number(process.env.ACADLY_PORT) || 7438, path: "/mcp" };
let session = null;

const write = (msg) => process.stdout.write(JSON.stringify(msg) + "\n");
const fail = (id, message) => { if (id !== undefined && id !== null) write({ jsonrpc: "2.0", id, error: { code: -32000, message } }); };

function forward(raw, id) {
  return new Promise((resolve) => {
    const headers = {
      "Content-Type": "application/json",
      "Accept": "application/json, text/event-stream",
      "Authorization": "Bearer " + TOKEN,
      "Content-Length": Buffer.byteLength(raw),
    };
    if (session) headers["Mcp-Session-Id"] = session;
    const req = http.request({ ...URL, method: "POST", headers }, (res) => {
      if (res.headers["mcp-session-id"]) session = res.headers["mcp-session-id"];
      let body = "";
      res.setEncoding("utf8");
      res.on("data", (c) => (body += c));
      res.on("end", () => {
        if (res.statusCode === 401) fail(id, "Acadly rejected the access token. Copy it again from Acadly → Settings → AI Agents and update it in Claude's extension settings.");
        else if (res.statusCode >= 200 && res.statusCode < 300 && body.trim()) {
          try { const out = JSON.parse(body); (Array.isArray(out) ? out : [out]).forEach(write); }
          catch { fail(id, "Acadly sent an unreadable reply."); }
        } else if (res.statusCode >= 300) fail(id, `Acadly answered with HTTP ${res.statusCode}.`);
        resolve();
      });
    });
    req.on("error", () => { fail(id, "Acadly isn't reachable. Open the Acadly app and turn on Settings → AI Agents → “Allow AI agents to connect”."); resolve(); });
    req.setTimeout(60000, () => { req.destroy(); });
    req.end(raw);
  });
}

// Process messages in order, one at a time.
let queue = Promise.resolve();
readline.createInterface({ input: process.stdin }).on("line", (line) => {
  const raw = line.trim();
  if (!raw) return;
  let id;
  try { const m = JSON.parse(raw); id = Array.isArray(m) ? undefined : m.id; } catch { return; }
  queue = queue.then(() => forward(raw, id));
});
process.stdin.on("end", () => queue.then(() => process.exit(0)));
