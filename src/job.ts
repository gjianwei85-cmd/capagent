// Agent-side: runs the owner's weekly opportunity scan, paying per-request
// in USD₮/USDC over Celo x402 for the search services it needs.
//
// Full runbook for the Track 2 demo:
//   1. `npm run vault`  — sign in to a regular website through Agent Vault
//                         (src/vault-signin.ts; the agent only ever handles
//                         mock tokens, never the owner's real credentials).
//   2. `npm run job`    — this file: buy the searches, write output/brief.md.
//
// Every payment is created by the x402 client configured below, and the
// budget policy in src/budget.ts is wired into that client in three layers
// (spend controls → requirement policy → pre-signing hook + ledger), so no
// payment can be signed that breaches the per-call or daily cap. The wallet
// key is loaded from env (AGENT_PRIVATE_KEY) and never written anywhere.
import { createPublicClient, http } from "viem";
import { celo } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";
import { writeFileSync } from "node:fs";
import { wrapFetchWithPayment, x402Client, type PaymentRequirements } from "@x402/fetch";
import { ExactEvmScheme, toClientEvmSigner } from "@x402/evm";
import {
  ACCEPTED_ASSETS,
  NETWORK_V1,
  NETWORK_V2,
  PER_CALL_CAP,
  RPC_URL,
  USDC_CELO,
  USDT_CELO,
} from "./config.js";
import { assertWithinBudget, recordSpend, remainingToday } from "./budget.js";

const OUT = new URL("../output/brief.md", import.meta.url).pathname;
const GATEWAY = "https://gateway.usebuy.ai/v1";

const QUERIES = [
  { label: "X — agent bounties & hackathons", path: "/social/x/posts/search", body: { query: "agent bounty hackathon no KYC developer" } },
  { label: "Reddit — agent bounties & hackathons", path: "/social/reddit/posts/search", body: { query: "AI agent bounty hackathon" } },
  { label: "X — Celo agents", path: "/social/x/posts/search", body: { query: "Celo AI agents x402" } },
  { label: "Reddit — Celo agents", path: "/social/reddit/posts/search", body: { query: "Celo AI agent" } },
];

// v1 requirements carry `maxAmountRequired`; v2 carries `amount`.
function amountOf(r: PaymentRequirements): bigint {
  const raw = (r as { amount?: string; maxAmountRequired?: string }).amount ??
    (r as { maxAmountRequired?: string }).maxAmountRequired;
  return BigInt(raw ?? "0");
}

function buildPayingFetch(account: ReturnType<typeof privateKeyToAccount>) {
  const transport = http(RPC_URL, { retryCount: 5, retryDelay: 3000 });
  const publicClient = createPublicClient({ chain: celo, transport });
  const signer = toClientEvmSigner(account, publicClient);
  const scheme = new ExactEvmScheme(signer);

  const client = new x402Client();
  // The buy gateway answers with a v2 PAYMENT-REQUIRED header and a v1 body;
  // register the exact scheme for both so either path can be paid.
  client.register(NETWORK_V2, scheme);
  client.registerV1(NETWORK_V1, scheme);

  // Layer 1 — the library's own spend controls: per-payment ceiling, and the
  // two Celo dollar stablecoins explicitly opted in with atomic caps.
  client.setSpendControls({
    maxAmountPerPayment: "$0.01",
    allowedAssets: [
      { network: NETWORK_V2, asset: USDT_CELO, maxAmountPerPayment: PER_CALL_CAP.toString() },
      { network: NETWORK_V2, asset: USDC_CELO, maxAmountPerPayment: PER_CALL_CAP.toString() },
    ],
  });

  // Layer 2 — requirement policy: only Celo requirements, only the accepted
  // stablecoins, only amounts inside the per-call cap are ever selected.
  client.registerPolicy((_version, reqs) =>
    reqs.filter((r) => {
      const network = r.network as string; // v1 uses "celo", v2 uses CAIP-2
      const networkOk = network === NETWORK_V2 || network === NETWORK_V1;
      const assetOk = ACCEPTED_ASSETS.some((a) => a.toLowerCase() === r.asset.toLowerCase());
      return networkOk && assetOk && amountOf(r) <= PER_CALL_CAP;
    }),
  );

  // Layer 3 — our budget ledger: abort payment creation if signing would
  // breach the remaining daily budget; record every settled payment.
  let currentLabel = "";
  client.onBeforePaymentCreation(async (ctx) => {
    try {
      assertWithinBudget(ctx.selectedRequirements.asset, amountOf(ctx.selectedRequirements));
    } catch (e) {
      return { abort: true, reason: e instanceof Error ? e.message : String(e) };
    }
  });
  client.onPaymentResponse(async (ctx) => {
    if (ctx.settleResponse?.success) {
      recordSpend({
        ts: new Date().toISOString(),
        label: currentLabel,
        asset: ctx.requirements.asset,
        amount: (ctx.settleResponse.amount ?? amountOf(ctx.requirements)).toString(),
        tx: ctx.settleResponse.transaction || undefined,
      });
    }
  });

  return {
    fetchWithPayment: wrapFetchWithPayment(fetch, client),
    setLabel: (label: string) => {
      currentLabel = label;
    },
  };
}

async function main() {
  const pk = process.env.AGENT_PRIVATE_KEY as `0x${string}` | undefined;
  if (!pk) throw new Error("AGENT_PRIVATE_KEY not set (agent wallet key, local env only)");
  const account = privateKeyToAccount(pk);
  console.log("agent wallet:", account.address);
  console.log("remaining daily budget (atomic):", remainingToday().toString());

  const { fetchWithPayment, setLabel } = buildPayingFetch(account);

  const sections: string[] = [];
  const payments: string[] = [];
  for (const q of QUERIES) {
    setLabel(q.label);
    const res = await fetchWithPayment(`${GATEWAY}${q.path}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(q.body),
    });
    const text = await res.text();
    payments.push(`- ${q.label}: HTTP ${res.status}`);
    sections.push(`## ${q.label}\n\n\`\`\`json\n${text.slice(0, 6000)}\n\`\`\``);
    console.log(q.label, "→", res.status);
  }

  const brief = `# Opportunity scan brief — produced by CapAgent

Paid for per-request over Celo x402 from the agent's own wallet, inside the
code-enforced budget policy in \`src/budget.ts\` (per-call and daily caps;
every settled payment is written to the spend ledger).

## Payments
${payments.join("\n")}

${sections.join("\n\n")}
`;
  writeFileSync(OUT, brief);
  console.log("brief written to output/brief.md");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
