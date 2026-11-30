# Asia Sweep Signals (TradingView, Pine Script v6)

Asian range liquidity sweep with a London open reversal, built as one indicator:

- Asian range box (00:00 to 06:00 UTC) with a size filter against daily ATR
- Buy / sell signal when London sweeps one side and a bar closes back inside
- SL beyond the sweep and 3 take profits drawn on the chart
- The reason for every signal in its tooltip (or written on the chart)
- Trend dashboard: 15m, 1H, 4H, 1D, 1W plus market structure
- Order blocks from breaks of swing highs and lows, removed once price closes through
- Results panel: trades, win rate, net R, profit factor, max drawdown (off by default)
- JSON alerts for buy, sell and close, ready for a webhook

## No repainting
- Signals, exits and zones are calculated on closed bars only.
- Daily and higher timeframe values use `[1]` with `lookahead_on`, so they come from the last closed bar.
- Alerts fire once per bar close. In Bar Replay every alert matches a label on the same bar.

## Scoring
A win is counted when the chosen TP is touched. If the stop and a target are inside the same bar, it counts as a loss. Trades still open at 20:00 UTC close at market.

## Webhook bridge (`bridge/`)
A small Node server that takes the JSON alerts and keeps a paper trade log. No dependencies.

```
HOOK_TOKEN=<long random string> node bridge/server.js
# TradingView webhook URL: https://<host>/hook/<HOOK_TOKEN>
```

Repeated alerts are ignored, and only one position per symbol is opened. A broker call goes in `placeOrder()`.

## Rules
`rules-sheet.pdf` lists every rule as a yes or no test with its number and setting.

This is the plain base rule from my Auralis research (github.com/muntazir-mehdii/Auralis), built to show the build. It is not tuned for profit, and past results do not promise future results.
