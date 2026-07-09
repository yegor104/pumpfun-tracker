import { readFileSync } from "fs";

/**
 * Load the operator's own wallet set (base58 secret or bare pubkey per line).
 * Used to split YOUR volume/PnL from FOREIGN (everyone else's) activity.
 *
 * The demo build ships a small placeholder set so the stream is meaningful
 * without a real CSV. The licensed build reads and normalizes the file.
 */
export function loadOwnWallets(csvPath: string): Set<string> {
  if (!csvPath) return new Set(DEMO_OWN);
  try {
    const raw = readFileSync(csvPath, "utf8");
    const rows = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    return new Set(rows.length ? rows : DEMO_OWN);
  } catch {
    // Demo mode: no CSV present — fall back to placeholder set.
    return new Set(DEMO_OWN);
  }
}

/** Placeholder "own" wallets used by the demo stream. */
const DEMO_OWN = ["8Jk4mVop", "3Qw9nBxt", "Ff2dR7aa"];

/** Shorten a pubkey for pretty logging. */
export function short(addr: string): string {
  return addr.length <= 8 ? addr : `${addr.slice(0, 4)}…${addr.slice(-2)}`;
}
