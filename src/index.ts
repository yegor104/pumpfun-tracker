import { Connection } from "@solana/web3.js";
import { loadConfig } from "./config";
import { loadOwnWallets, short } from "./wallets";
import { runTracker } from "./tracker";

async function main() {
  console.log("┌───────────────────────────────────────┐");
  console.log("│            Pump.fun Tracker             │");
  console.log("│   live buy/sell · foreign vs own · PnL  │");
  console.log("└───────────────────────────────────────┘\n");

  const cfg = loadConfig();
  const conn = new Connection(cfg.rpcUrl, "confirmed");

  const own = loadOwnWallets(cfg.ownWalletsCsv);
  console.log(`Mint        : ${cfg.mint}`);
  console.log(`RPC / WS    : ${short(cfg.rpcUrl)} · ${cfg.wsUrl ? "ws ✓" : "ws (rpc-derived)"}`);
  console.log(`Own wallets : ${own.size} loaded (split from foreign volume)`);
  console.log(`Min delta   : ${cfg.minSolDelta} SOL     Whale alert : ${cfg.whaleSol} SOL`);
  console.log(`Alerts      : ${cfg.telegramBotToken ? "Telegram ✓" : "off"}\n`);

  await runTracker(conn, cfg);
}

main().catch((e) => {
  console.error("Fatal:", e.message);
  process.exit(1);
});
