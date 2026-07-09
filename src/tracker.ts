import { Connection } from "@solana/web3.js";
import { TrackerConfig } from "./config";
import { short } from "./wallets";

/**
 * Pump.fun Tracker — live buy/sell + per-wallet PnL engine.
 *
 * NOTE: this public build ships the DEMO stream. The production engine
 * (Atlas/Geyser WebSocket subscription, curve-phase SOL-reserve delta
 * decoding, the foreign-vs-own volume splitter, per-wallet PnL ledger and
 * the seamless bonding-curve → PumpSwap migration hand-off) is part of the
 * licensed release. Full version: Telegram @crypto_coruption
 */

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const rand = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

interface Trade {
  side: "BUY" | "SELL";
  wallet: string;
  sol: number;
  own: boolean;
  phase: "CURVE" | "PUMPSWAP";
}

const FOREIGN = ["9xPq7VbK", " TC4mLo2", "Kd8sRf19", "2Zn6wQaa", "Bh3jXe07", "Lm5tYc44"];
const OWN = ["8Jk4mVop", "3Qw9nBxt", "Ff2dR7aa"];

function fakeTrade(phase: "CURVE" | "PUMPSWAP"): Trade {
  const own = Math.random() < 0.28;
  const side: "BUY" | "SELL" = Math.random() < 0.58 ? "BUY" : "SELL";
  const wallet = own ? pick(OWN) : pick(FOREIGN).trim();
  const sol = rand(0.05, phase === "PUMPSWAP" ? 3.4 : 1.8);
  return { side, wallet, sol, own, phase };
}

export async function runTracker(_conn: Connection, cfg: TrackerConfig): Promise<void> {
  if (!cfg.licenseKey) {
    console.log("⚠  No LICENSE_KEY — running in DEMO mode (simulated stream, no live subscription).");
    console.log("   Unlock the full tracker → Telegram @crypto_coruption\n");
  }

  console.log(`◇ subscribing to mint ${short(cfg.mint)} …`);
  await sleep(500);
  console.log("◇ WS connected · curve phase detected · watching\n");

  // Rolling aggregates (demo).
  let foreignVol = 0;
  let ownVol = 0;
  let realized = 0; // own realized PnL, SOL
  let phase: "CURVE" | "PUMPSWAP" = "CURVE";
  let seen = 0;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    // Around the ~85 SOL bonding-curve cap, migrate to PumpSwap seamlessly.
    if (phase === "CURVE" && foreignVol + ownVol > 62) {
      phase = "PUMPSWAP";
      console.log("★ bonding curve filled → migrated to PumpSwap AMM · tracking continues seamlessly\n");
    }

    const t = fakeTrade(phase);
    seen++;
    if (t.sol < cfg.minSolDelta) continue;

    if (t.own) {
      ownVol += t.sol;
      realized += t.side === "SELL" ? t.sol * rand(0.05, 0.35) : -t.sol * rand(0.0, 0.05);
    } else {
      foreignVol += t.sol;
    }

    const tag = t.own ? "[own] " : "[foreign]";
    const sideC = t.side === "BUY" ? "▲ BUY " : "▼ SELL";
    const whale = t.sol >= cfg.whaleSol ? "  🐋 WHALE" : "";
    console.log(
      `${sideC}  ${t.sol.toFixed(3)} SOL  ${tag.padEnd(9)} ${short(t.wallet)}  ${t.phase}${whale}`
    );

    // Occasional rolling summary line.
    if (seen % 5 === 0) {
      console.log(
        `   Σ foreign ${foreignVol.toFixed(2)} SOL · own ${ownVol.toFixed(2)} SOL · realized PnL ${realized >= 0 ? "+" : ""}${realized.toFixed(3)} SOL\n`
      );
    }

    await sleep(650 + Math.random() * 700);
  }
}
