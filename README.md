# Pump.fun Tracker

A real-time, on-chain activity tracker for Pump.fun / PumpSwap tokens. It subscribes to a token over WebSocket, decodes each trade as it lands (buy/sell, SOL size, and the signing wallet), computes per-wallet realized PnL, and continues tracking seamlessly as a token migrates from the bonding curve to the PumpSwap AMM.

![demo](./assets/demo.svg)

> For research, testing and use on your own projects. Follow the rules of the platforms you use.

## Features

- **Real-time trade decoding** — subscribes to a token mint over WebSocket and decodes every trade the instant it lands: side (buy/sell), size in SOL, and the signing wallet.
- **Bonding-curve reserve reads** — reads the bonding-curve SOL reserve delta directly on-chain, so curve-phase trades are observed without depending on aggregator indexing.
- **Curve → PumpSwap continuity** — follows the same mint from the bonding curve onto the PumpSwap AMM without dropping trades or resetting counters.
- **Per-wallet realized PnL ledger** — maintains a running realized-PnL ledger keyed by wallet address.
- **Own vs. other-address split** — optionally load a list of your own wallet addresses to label and separate your activity from all other addresses in the tape.
- **Address labeling** — tags notable addresses (e.g. large buyers, dev wallet) on sight for easier reading of the stream.
- **Configurable size threshold** — flag trades above a user-defined SOL threshold.
- **Telegram alerts** — optional push notifications for threshold events (large trades, dev-wallet sells, sell-pressure spikes) with user-set thresholds.
- **Runs unattended** — designed for continuous 24/7 operation.
- **Environment-driven configuration** — RPC/WS endpoints, mint, own-wallet list and thresholds are set via `.env`.

## How it works

The tracker opens a WebSocket subscription to the target mint and decodes each incoming trade, reading the bonding-curve SOL reserve delta directly from on-chain account state. It attributes every trade to its signing wallet and updates a per-wallet realized-PnL ledger. When the token graduates from the bonding curve to the PumpSwap AMM, the tracker continues following the same mint against the AMM reserves, so counters and PnL carry across the migration without a gap.

## Tech

TypeScript · `@solana/web3.js` · `@solana/spl-token` · real-time WebSocket (Atlas/Geyser-class) subscription · Pump.fun bonding-curve account decoding · PumpSwap AMM reserves · per-wallet PnL ledger · Telegram alerting.

## Usage

```bash
git clone https://github.com/yegor104/pumpfun-tracker.git
cd pumpfun-tracker
npm install
cp .env.copy .env      # RPC_URL, WS_URL, MINT, OWN_WALLETS_CSV, WHALE_SOL
npm start
```

> Public build runs in demo mode. Full version available on request.

## Contact

Questions or full version — Telegram: [@crypto_coruption](https://t.me/crypto_coruption).

---

<sub>Disclaimer: provided as-is, without warranty. The operator assumes full responsibility for use and for compliance with the rules and laws of their jurisdiction.</sub>
