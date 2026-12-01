// ARCHIVED — Track 4 (Altana) design, DROPPED before any mainnet run.
// Not part of the build or the submitted entry. See README.md in this folder.
// Owner-side: revoke the agent session (immediate, monotonic — a revoked key
// can never be reactivated). Run when the job is done or at expiry cleanup.
import { createClient, signerFromPrivateKey, deserializeSession } from "@altananetwork/sdk";
import { readFileSync } from "node:fs";
import { CHAIN, APP_CODE } from "./config.js";

const SESSION_FILE = new URL("../.session.json", import.meta.url).pathname;
const SESSION_KEY_FILE = new URL("../.session-key", import.meta.url).pathname;

async function main() {
  const adminPk = process.env.OWNER_PRIVATE_KEY as `0x${string}`;
  if (!adminPk) throw new Error("OWNER_PRIVATE_KEY not set");
  const sessionPk = readFileSync(SESSION_KEY_FILE, "utf8").trim() as `0x${string}`;
  const stored = JSON.parse(readFileSync(SESSION_FILE, "utf8"));
  const client = createClient({ chains: [CHAIN], appCode: APP_CODE });
  const admin = signerFromPrivateKey(adminPk);
  const wallet = await client.createWallet({ signer: admin });
  const session = deserializeSession(stored, signerFromPrivateKey(sessionPk));
  const res = await (client as any).revokeSession({ wallet, signer: admin, session });
  console.log("revoked:", JSON.stringify(res, (_, v) => (typeof v === "bigint" ? v.toString() : v), 2));
}

main().catch((e) => { console.error(e); process.exit(1); });
