// Alert bridge: TradingView webhook -> paper trade log.
// Run: HOOK_TOKEN=some-long-random-string node server.js
// TradingView alert webhook URL: https://<your-host>/hook/<HOOK_TOKEN>
// TradingView webhooks cannot send headers, so the secret lives in the URL path.
// Paper mode only. A live broker call goes in placeOrder() once the rules are signed off.

const http = require("http");
const fs = require("fs");

const TOKEN = process.env.HOOK_TOKEN;
const PORT = process.env.PORT || 8080;
const LOG = process.env.LOG_FILE || "trades.jsonl";
if (!TOKEN || TOKEN.length < 16) throw new Error("Set HOOK_TOKEN (16+ characters)");

const open = new Map(); // symbol -> position
const seen = new Set(); // symbol|side|time, so a repeated alert never doubles a trade

function log(entry) {
  fs.appendFileSync(LOG, JSON.stringify({ at: new Date().toISOString(), ...entry }) + "\n");
}

function placeOrder(a) {
  // Paper fill at the alert price. Swap this for Binance / Alpaca / an MT5 bridge later.
  return { filled: true, price: a.entry };
}

function handle(a) {
  const key = `${a.symbol}|${a.side}|${a.time}`;
  if (seen.has(key)) return { ok: true, note: "duplicate ignored" };
  seen.add(key);

  if (a.side === "buy" || a.side === "sell") {
    if (open.has(a.symbol)) return { ok: false, note: "position already open" };
    for (const k of ["entry", "sl", "tp1", "tp2", "tp3"]) {
      if (typeof a[k] !== "number" || !isFinite(a[k])) return { ok: false, note: `bad ${k}` };
    }
    const fill = placeOrder(a);
    open.set(a.symbol, { ...a, fill });
    log({ event: "open", ...a, fill });
    return { ok: true, note: "opened (paper)" };
  }
  if (a.side === "close") {
    const pos = open.get(a.symbol);
    open.delete(a.symbol);
    log({ event: "close", symbol: a.symbol, result_r: a.result_r, was: pos || null });
    return { ok: true, note: pos ? "closed (paper)" : "nothing open" };
  }
  return { ok: false, note: "unknown side" };
}

http
  .createServer((req, res) => {
    const send = (code, body) => {
      res.writeHead(code, { "content-type": "application/json" });
      res.end(JSON.stringify(body));
    };
    if (req.method === "GET" && req.url === "/positions") return send(200, [...open.values()]);
    if (req.method !== "POST" || req.url !== `/hook/${TOKEN}`) return send(404, { ok: false });

    let raw = "";
    req.on("data", (c) => {
      raw += c;
      if (raw.length > 10_000) req.destroy();
    });
    req.on("end", () => {
      let alert;
      try {
        alert = JSON.parse(raw);
      } catch {
        return send(400, { ok: false, note: "not JSON" });
      }
      send(200, handle(alert));
    });
  })
  .listen(PORT, () => console.log(`bridge listening on :${PORT} (paper mode)`));
