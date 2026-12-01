// ARCHIVED — Track 4 (Altana) design, DROPPED before any mainnet run.
// Not part of the build or the submitted entry. See README.md in this folder.
// Owner-side, run ONCE: creates the Altana wallet (counterfactual EIP-7702,
// address == owner EOA), quotes the grant, then grants the agent a session key
// with a spend cap + contract allowlist + expiry. Keys are registered on the
// Altana KeyStore by default (register stays ON — required for the hackathon).
import { createClient, signerFromPrivateKey, createPrivateKeySigner, serializeSession } from "@altananetwork/sdk";
import { generatePrivateKey } from "viem/accounts";
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { CHAIN, APP_CODE, USDT_CELO, SPEND_CAP_USDT, SESSION_EXPIRY_SECONDS, CHAIN_ID } from "./config.js";

const SESSION_FILE = new URL("../.session.json", import.meta.url).pathname;
const SESSION_KEY_FILE = new URL("../.session-key", import.meta.url).pathname;

async function main() {
  const adminPk = process.env.OWNER_PRIVATE_KEY as `0x${string}`;
  if (!adminPk) throw new Error("OWNER_PRIVATE_KEY not set (owner key store only)");

  const client = createClient({ chains: [CHAIN], appCode: APP_CODE });
  const admin = signerFromPrivateKey(adminPk);
  const wallet = await client.createWallet({ signer: admin });
  console.log("wallet (== owner EOA):", wallet.address);

  // Persist the session key BEFORE granting — if it is lost, the authorization
  // is bricked (SDK generates an in-memory key otherwise).
  let sessionPk: `0x${string}`;
  if (existsSync(SESSION_KEY_FILE)) {
    sessionPk = readFileSync(SESSION_KEY_FILE, "utf8").trim() as `0x${string}`;
  } else {
    sessionPk = generatePrivateKey();
    writeFileSync(SESSION_KEY_FILE, sessionPk, { mode: 0o600 });
  }
  const sessionSigner = signerFromPrivateKey(sessionPk);

  const grantOpts = {
    wallet,
    signer: admin,
    sessionSigner,
    permissions: {
      // Allowlist: filled with the contracts the job actually calls
      // (Permit2 / x402 settlement path + buy service contracts) — see job.ts.
      calls: [] as { to: string; signature?: string }[],
      spend: [{ token: USDT_CELO, limit: SPEND_CAP_USDT, period: "day" as const }],
    },
    expiry: Math.floor(Date.now() / 1000) + SESSION_EXPIRY_SECONDS,
    chainId: CHAIN_ID,
    x402Tokens: [USDT_CELO],
    // register: true is the default — do NOT set false.
  };

  const quote = await client.quoteGrantSession(grantOpts);
  console.log("grant quote:", JSON.stringify(quote, (_, v) => (typeof v === "bigint" ? v.toString() : v), 2));

  const session = await client.grantSession(grantOpts);
  writeFileSync(SESSION_FILE, JSON.stringify(serializeSession(session), null, 2), { mode: 0o600 });
  console.log("session granted. keyId:", (session as any).keyId, "tx:", (session as any).transactionHash);
}

main().catch((e) => { console.error(e); process.exit(1); });
