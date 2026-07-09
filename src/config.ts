import "dotenv/config";

export interface TrackerConfig {
  rpcUrl: string;
  wsUrl: string;
  mint: string;
  ownWalletsCsv: string;
  minSolDelta: number;
  whaleSol: number;
  telegramBotToken: string;
  telegramChatId: string;
  licenseKey: string;
}

function req(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing required env: ${name} (copy .env.copy → .env and fill it in)`);
  return v;
}

export function loadConfig(): TrackerConfig {
  return {
    rpcUrl: req("RPC_URL"),
    wsUrl: process.env.WS_URL ?? "",
    mint: req("MINT"),
    ownWalletsCsv: process.env.OWN_WALLETS_CSV ?? "",
    minSolDelta: Number(process.env.MIN_SOL_DELTA ?? 0.05),
    whaleSol: Number(process.env.WHALE_SOL ?? 2.0),
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN ?? "",
    telegramChatId: process.env.TELEGRAM_CHAT_ID ?? "",
    licenseKey: process.env.LICENSE_KEY ?? "",
  };
}
