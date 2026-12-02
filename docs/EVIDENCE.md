# Evidence — CapAgent mainnet run

All activity is on Celo mainnet (chain 42220), from the agent wallet
`0x2AA2af8ae2411f4BAAAA6A7594cC4a034aD25952`, funded only with hackathon
faucet funds. This file is filled in as each step completes; nothing here is
claimed before it is verifiable on a block explorer.

## Loops enrollment

- [x] Enrolled in "Agents Open for Business" (2026-12-01). Attribution code
  issued by Loops: `celo_f9bdfda423fc` (now set in `src/config.ts`; the
  repo-derived prediction `celo_dc48b6a66ad7` differed, so the issued code was
  adopted before any mainnet transaction).

## Funding

- [x] CELO faucet claim (FaucetDrops, code PM2M4C): 0.25 CELO —
  tx `0xdc58c7b2dfae50b862f174cad7b63376e9b7adc80032983554be44dbd1e80627`
- [x] USD₮ faucet: **refilled and claimed 2026-12-02** — the daily watch
  found the faucet contract holding 4.4492 USD₮ (was 0.0052 USD₮ on
  2026-12-01); a 0.10 USD₮ claim landed, tx
  `0xfa322320b9996c28d950bb6bdefa01317f6dc30982014be03d8fae8cb3b23eb6`
  (block 84277309; receipt status success — Transfer of exactly 100,000
  atomic USD₮ from the faucet contract to the agent wallet). Wallet
  USD₮ after: **0.101968** (was 0.001968). The owner gave the go-ahead
  later that morning (2026-12-02 ~10:42 CST), lifting the 2026-12-01
  pause on the paid calls, and the remaining three searches ran the
  same day — see The job run below.
- [ ] Mento swap CELO → USD₮ (funds the x402 purchases): **blocked —
  verified 2026-12-01 that Mento has no CELO route at all**: every quote
  (CELO → USD₮ and CELO → USDC, tranches 0.05–0.125 CELO) failed with
  "No route found"; the FPMM factory (8 pools) and the BiPoolManager
  (10 exchanges) contain no pool/exchange involving CELO, so no Mento
  CELO → stablecoin path exists. No swap was sent; balances unchanged.
  Uniswap v3 was tried next (below).
- [x] Uniswap v3 swap CELO → USD₮ — **executed 2026-12-01 under the owner's
  "Option A" approval** (swap nearly all CELO; the earlier ≤0.15-in /
  ≥0.08-reserve caps were superseded). An earlier session had verified the
  route and contracts (Factory `0xAfE208a311B21f13EF87E33A90049fC17A7acDEc`,
  QuoterV2 `0x82825d0554fA07f7FC52Ab63c961F330fdEFa8E8`, SwapRouter02
  `0x5615CDAb10dc425a742d643d949a7F474C01abc4`) and found CELO priced at
  ≈ $0.059, which is why the out is small. Asset: USD₮ (the job accepts
  USD₮/USDC; USD₮ preferred). Pool: CELO/USD₮ fee 3000
  (`0x1219b06380157f0eA0468F4f714D66e7F89D6956`).
  - Approve (CELO → SwapRouter02): tx
    `0x382a2e641f20b2e67c886ad1e0a097f26d2dc09cfa01c9e90f69c59bc84db8fb`
  - First swap attempt: tx
    `0x65e55138ae9573d7b06175cd3122f0038fc07af155156751f41abb55e7c703e8` —
    **reverted (STF)**: the filled gas limit × fee cap reserved 0.0370 CELO
    upfront, more than the balance headroom above the swap amount, so the
    router's transferFrom saw a reduced CELO balance (on Celo the native
    balance is the ERC20 balance). No stablecoin moved; 0.0252 CELO of gas
    was burned.
  - Retry with pinned gas (230,000) and fee cap (230 gwei) and the amount
    sized as balance − reserve − margin: **0.119052839049 CELO →
    0.006968 USD₮**, tx
    `0x03bb8608226de5bfb660b4a6d425af5b62baa4a8a902bcdc8e1c01427ff45c06`
    (block 84197994; received exactly the quoted amount).
  - Balances after: **0.02282868609103315 CELO / 0.006968 USD₮ / 0 USDC**,
    nonce 4. The USD₮ funds exactly one $0.005 x402 call plus margin.

## Identity

- [x] ERC-8004 registration (`register(agentURI)`, attribution-tagged):
  tx `0x994c17ddd3d44e9051f0aa065b59168335410b55a3f43188934916ac5c267eb8` —
  agentId **10194** — 8004scan https://8004scan.io/agents/celo/10194 —
  registration cost 0.0408 CELO (gas).

## The job run

- [x] Agent Vault sign-in leg (`npm run vault`): target site **Figma**
  (https://www.figma.com/login), completed **2026-12-01 17:21 CST**
  (2026-12-01T09:21:56Z) — the agent handled mock tokens only; the vault
  proxy substituted the real credentials. Signed-in state verified with
  the Agent Vault recipe registry's Figma marker (a "See what…" button on
  figma.com/files). Full record: `output/vault-evidence.json`. Setup: the
  owner created the Agent Vault account, saved ONE Figma login (a
  throwaway demo account), and scoped the API key to that login only
  ("No cards · 1 login"). Quora was the original demo target; its signup
  is gated by a human-verification check, so the demo login moved to
  Figma. (One false start along the way: the vault entry's first stored
  password did not match the account's, so early sign-in attempts failed
  until the entry was corrected in the dashboard.)
- [x] x402 purchases via the buy gateway (the four searches defined in
  `src/job.ts`, run 2026-12-01 + 2026-12-02 through the project's own
  client construction, budget hooks and spend ledger), each $0.005,
  settled through Celo's x402 facilitator:
  - **Settled call 2026-12-01 (Option A evidence run): X post search
    "agent bounty hackathon no KYC developer" — $0.005 USD₮, settlement tx
    `0x5f2256eaa986dbd48aeb2bf019919d7303f88b03d0d320a0631dc3ed08f48aa2`**
    (Celo mainnet, block 84212922; receipt status success — Transfer of
    5000 atomic USD₮ from the agent wallet to the gateway payTo
    `0x20faAca5F980E29639A0FCC6dcA6988E18ed333B` via EIP-3009
    `transferWithAuthorization`, submitted by the facilitator, so the wallet
    paid no gas and its nonce stayed 4). HTTP 200; the gateway returned a
    real X timeline (provider tikhub) of hackathon/bounty posts. Balances
    after: **0.02282868609103315 CELO / 0.001968 USD₮ / 0 USDC**. Full
    record: `output/x402-evidence-1.json`; the spend was written to the
    budget ledger at settlement. At the time, the wallet's remaining
    USD₮ (0.001968) could not fund another $0.005 call; the remaining
    three searches ran on 2026-12-02 (next bullets) after the USD₮
    faucet refill claim (see Funding above) and the owner's go-ahead.
  - **Settled calls 2026-12-02 (full-job completion run, owner-approved
    ~10:42 CST; funded by the faucet claim): all three remaining
    searches settled at $0.005 USD₮ each**, every receipt verified
    onchain (status success; Transfer of exactly 5000 atomic USD₮ from
    the agent wallet to the gateway payTo
    `0x20faAca5F980E29639A0FCC6dcA6988E18ed333B` via EIP-3009, submitted
    by the facilitator, so the wallet paid no gas and its nonce stayed
    4); every spend was written to the budget ledger at settlement:
    - Reddit post search "AI agent bounty hackathon" — HTTP 200,
      settlement tx
      `0x618a227b3f84e59abd822a8088c8e305b0283815107f0e68b1712ec2cf419521`
      (block 84278694); the gateway returned a real Reddit listing
      (provider tikhub, 7 posts). Record: `output/x402-evidence-2.json`.
    - Reddit post search "Celo AI agent" — HTTP 200, settlement tx
      `0x732ff9e41e3f017aea363c5264325493f1cbe7366fe7b1e6af580cd85e9dae9a`
      (block 84279485); real Reddit listing (provider tikhub, 7 posts).
      Record: `output/x402-evidence-4.json`.
    - X post search "Celo AI agents x402" — HTTP 200, settlement tx
      `0xd144fd4f4c4d3a4609ab53405d4318109382d50ad56db8fc893bea54874a8c71`
      (block 84279985); real X timeline (provider tikhub, 19 posts,
      leading with Celo joining the x402 Foundation). Record:
      `output/x402-evidence-3.json`. This search needed four
      invocations: the first three (02:45, 02:51, 02:56 UTC) each
      reached payment creation but the gateway answered **HTTP 503
      `{"error":"provider_error","providerStatus":502,"paymentSettled":false,"retryable":true}`**
      — its upstream X-data provider was degraded (both Reddit searches
      settled first-try in the same window). After each 503 the wallet's
      USD₮ balance was re-verified onchain as unchanged and the retry
      waited out the signed authorization's 300 s validity window, so
      no double payment was possible; the fourth invocation (03:05 UTC)
      settled. Exactly one 5000-atomic Transfer for this search exists
      onchain.
    Balances after the full run: **0.02282868609103315 CELO / 0.086968
    USD₮ / 0 USDC**, nonce 4 (USD₮ 0.101968 − 3 × 0.005).
  - Intermediate attempt 2026-12-01 (same session, minutes before the
    settled call): the egress window had opened (probes via BOTH node
    fetch and curl drew the gateway's 402 in ~1.2–1.5 s), payment creation
    began, but the gateway answered **HTTP 503
    `{"error":"provider_error","providerStatus":502,"paymentSettled":false,"retryable":true}`**
    — its upstream data provider failed and the gateway itself confirmed
    nothing settled. Balances were re-verified unchanged, and the retry
    waited out the signed authorization's 300 s validity window before
    running again, so no double payment was possible.
  - Attempt 2026-12-01 (Option A evidence run, standalone X-search call,
    USD₮): **failed at the network layer before any payment** — the initial
    (unpaid) request to gateway.usebuy.ai timed out waiting for response
    headers (`UND_ERR_HEADERS_TIMEOUT`, this VM's flaky egress). No 402 was
    received, no payment payload was created, nothing settled; balances
    re-verified unchanged (0.006968 USD₮ / nonce 4) and no spend-ledger
    entry exists. Retry pending.
  - Retry 2026-12-01 (owner-authorized; runner hardened with a 75 s
    per-request timeout and up to 5 attempts, retries allowed only before
    payment creation begins): **failed pre-payment again, on all 5
    attempts** — every attempt aborted with `TimeoutError` at the 75 s cap
    on the initial (unpaid) POST to gateway.usebuy.ai; no 402 was ever
    received, payment creation never began, nothing was signed or settled.
    Balances re-verified byte-identical afterwards (0.02282868609103315
    CELO / 0.006968 USD₮ / 0 USDC, nonce 4); no spend-ledger entry. (The
    failure record written to `output/x402-evidence-1.json` by this run
    was later superseded by the settled call's record in the same file —
    see the settled-call line above.) The gateway's unpaid
    endpoint was unreachable within 75 s from this VM's egress on
    every attempt in that window (the earlier free probe in the build session did get a
    402, so the route itself is proven); the blocker was the network
    path, not funds, budget, or the Agent Vault key.
- [x] Deliverable: `output/brief.md` — first produced 2026-12-01 from
  the settled evidence-run call's returned X-search data (evidence-run
  scope: one of the job's four planned searches), then **regenerated
  2026-12-02 from all four settled searches** (per-call records in
  `output/x402-evidence-1.json` … `output/x402-evidence-4.json`); the
  brief states this run composition itself.

## Budget audit

- Per-call cap $0.01 / daily cap $0.10 (see `src/budget.ts`).
- Total spent across the whole run: **$0.020** (4 settled calls × 5000
  atomic USD₮, all recorded in the spend ledger at settlement: 2026-12-01
  tx `0x5f2256eaa986dbd48aeb2bf019919d7303f88b03d0d320a0631dc3ed08f48aa2`;
  2026-12-02 txs `0x618a227b3f84e59abd822a8088c8e305b0283815107f0e68b1712ec2cf419521`,
  `0x732ff9e41e3f017aea363c5264325493f1cbe7366fe7b1e6af580cd85e9dae9a`,
  `0xd144fd4f4c4d3a4609ab53405d4318109382d50ad56db8fc893bea54874a8c71`).
  The 2026-12-02 daily total ($0.015) stayed well inside the $0.10/day
  cap, and every call inside the $0.01 per-call cap. Wallet after the
  2026-12-02 USD₮ faucet claim (+0.10 USD₮, tx
  `0xfa322320b9996c28d950bb6bdefa01317f6dc30982014be03d8fae8cb3b23eb6`)
  was 0.02282868609103315 CELO / 0.101968 USD₮ / 0 USDC, nonce 4; after
  the three completion-run settlements: **0.02282868609103315 CELO /
  0.086968 USD₮ / 0 USDC, nonce 4** (all settlements are
  facilitator-submitted EIP-3009 transfers, so the wallet paid no gas).
