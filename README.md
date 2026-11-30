# Confluence Signals (TradingView, Pine Script v6)

Buy and sell signals that only fire when a checklist agrees, on any market and any timeframe.

- **Trigger:** an ATR trend line flips (default 10, 3.0)
- **Checklist:** higher timeframe trend, market structure, RSI, ADX, volume, room to the nearest opposing zone. Each filter can be switched on or off, and you set how many must pass.
- **Why, and why not:** every signal shows its score (for example `BUY 5/6`) and the checklist in its tooltip. When a flip fails the checklist, an × is drawn and its tooltip lists the checks that failed.
- **SL and 3 take profits:** one third closes at each TP. The stop moves to entry after TP1, and whatever is left closes on the opposite flip.
- **Dashboard:** live checklist for long and short, trend on 15m, 1H, 4H and 1D, current position
- **Zones:** order blocks from breaks of swing highs and lows, removed once price closes through
- **Results panel** (off by default): trades, win rate, net R, profit factor, max drawdown
- **JSON alerts** for buy, sell and close, ready for a webhook

## No repainting
- Signals, exits and zones are calculated on closed bars only.
- Higher timeframe values use `[1]` with `lookahead_on`, so they come from the last closed bar.
- Alerts fire once per bar close. In Bar Replay, every alert matches a label on the same bar.

## Scoring
If the stop and a target are inside the same bar, the stop is counted first.

## Webhook bridge (`bridge/`)
A small Node server that takes the JSON alerts and keeps a paper trade log. It has no dependencies.

```
HOOK_TOKEN=<long random string> node bridge/server.js
# TradingView webhook URL: https://<host>/hook/<HOOK_TOKEN>
```

Repeated alerts are ignored, and only one position per symbol is opened. A broker call goes in `placeOrder()`.

## Rules
`rules-sheet.pdf` lists every rule as a yes or no test, with its number and setting.

Past results on a chart do not promise future results.
