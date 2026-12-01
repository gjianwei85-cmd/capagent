// ARCHIVED — Track 4 (Altana) fee-quote probe, DROPPED before any mainnet run.
// Not part of the build or the submitted entry. See README.md in this folder.
import { createClient, CELO, signerFromPrivateKey } from "@altananetwork/sdk";
import { generatePrivateKey } from "viem/accounts";
import { readFileSync } from "node:fs";
const w = JSON.parse(readFileSync(process.env.HOME + "/workspace/goals/celo-2-4/hidden_files/owner-wallet.json", "utf8"));
const client = createClient({ chains: [CELO], appCode: ["capagent", "celo_dc48b6a66ad7"] });
const admin = signerFromPrivateKey(w.privateKey);
const wallet = await client.createWallet({ signer: admin });
console.log("wallet:", wallet.address);
const sessionSigner = signerFromPrivateKey(generatePrivateKey());
const USDT = "0x48065fbBE25f71C9282ddf5e1cD6D6A887483D5e";
const opts = {
  wallet, signer: admin, sessionSigner,
  permissions: { spend: [{ token: USDT, limit: 100000n, period: "day" }] },
  expiry: Math.floor(Date.now() / 1000) + 6 * 24 * 3600,
  chainId: 42220,
  x402Tokens: [USDT],
};
try {
  const q = await client.quoteGrantSession(opts);
  console.log("QUOTE:", JSON.stringify(q, (_, v) => (typeof v === "bigint" ? v.toString() : v), 2));
} catch (e) {
  console.log("QUOTE FAILED:", e?.message || e);
}
