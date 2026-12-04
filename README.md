# CapAgent — a budget-capped purchasing & research agent on Celo

**Built for the Celo "Agents Open for Business" hackathon — Track 2 (Agent Vault: Online & Onchain Checkouts).**

## The real job

An independent developer (the owner) wants a weekly scan of currently-open, no-KYC developer bounties and agent-tooling opportunities — with sources and links — without spending an afternoon doing it by hand. He delegates it to CapAgent, an agent that can *spend real money to do the job*, but only inside a strict budget he sets in advance:

1. CapAgent signs in to a regular website through **Agent Vault**. The vault holds the login; the agent process only ever handles mock tokens (`av_login_*`), so the owner's real password never reaches the agent, this repo, or any log.
2. CapAgent pays per-request in stablecoins via **Celo's x402 facilitator** for the search services it needs from the **buy** marketplace (`gateway.usebuy.ai` — X and Reddit post search at $0.005 per call, verified live against the gateway's 402 response).
3. CapAgent compiles what it bought into a finished brief (`output/brief.md`) and stops. Total planned spend for the whole job: **≈ $0.03–0.05**.

## The budget — enforced in code, stated honestly

CapAgent's wallet is an ordinary EOA. There is **no onchain session-key enforcement in this build** (an earlier two-track design explored exactly that; it was dropped before any mainnet run — see `archive/track4-altana/`). Instead, the budget is a hard policy implemented inside the payment path itself, in `src/budget.ts` and the client wiring in `src/job.ts`:

- **Per-call cap:** $0.01 max per payment. A `PaymentPolicy` on the x402 client drops any requirement that is not Celo, not USD₮/USDC, or over the cap — it is never selected, never signed.
- **Daily cap:** $0.10 per UTC day across both stablecoins. An `onBeforePaymentCreation` hook checks the remaining budget *before* any signature is produced and aborts payment creation if signing would breach it.
- **Ledger:** every settled payment is appended to a persistent spend ledger (`.spend-ledger.json`, local) by an `onPaymentResponse` hook, so the daily total survives restarts and is auditable.
- **Belt and braces:** the wallet is only ever funded with hackathon faucet dust (0.25 CELO, plus ≈0.05 USD₮ from a small swap), so even a hypothetical policy bug has almost nothing to lose.

## Architecture

```
owner (independent developer)
  │  one-time setup: Agent Vault account + ONE saved login + scoped API key
  │  funds the agent wallet with faucet dust; sets the caps in src/config.ts
  ▼
CapAgent (Node.js, this repo)
  ├─ src/vault-signin.ts   → Agent Vault session: sign-in on a regular
  │                          website; agent sees mock tokens only
  ├─ src/job.ts            → x402 client (@x402/fetch + @x402/evm, exact
  │                          scheme) paying the buy gateway per request,
  │                          budget hooks from src/budget.ts on every payment
  ├─ src/register8004.ts   → one-time ERC-8004 identity registration,
  │                          attribution-tagged (see below)
  └─ output/brief.md       → the finished weekly brief for the owner
```

- **Chain:** Celo mainnet (42220) only.
- **Payments:** x402 (v1 and v2) `exact` scheme in USD₮ (`0x48065f…83D5e`) or USDC (`0xcebA93…32118C`) on Celo, settled through Celo's x402 facilitator; the agent's payout/PayTo wallet is registered with the hackathon entry.
- **Identity:** the agent is registered on **ERC-8004** (Celo Identity Registry `0x8004A169FB4a3325136EB29fA0ceB6D2e539a432`); its registration file is `agent-registration.json` in this repo.
- **Attribution:** the hackathon ERC-8021 attribution code is wired in `src/config.ts` and applied to every direct transaction via `@celo/attribution-tags` **before** the first transaction is sent (x402 settlements cannot carry the tag; the PayTo wallet registration covers those).

## Demo

- 🎥 **Video walkthrough:** [demo/capagent-demo.mp4](demo/capagent-demo.mp4) — the full job end to end: Agent Vault sign-in, four paid x402 searches ($0.020 total), and the brief it produced. Stills: [the finished brief](demo/screenshot-brief.png) and [the onchain evidence](demo/screenshot-evidence.png).
- 🧪 **Try it yourself (read-only, no keys):** `npm install && npm run status` prints the agent wallet's balances and ERC-8004 identity count from Celo mainnet. The full job (`npm run vault`, then `npm run job`) needs the owner's Agent Vault setup and a funded wallet key in `.env` — see [Run it](#run-it). There is no hosted interactive demo: the agent pays with a real wallet, so a live try-it link would spend the owner's money.

## Run it

```bash
npm install
npm test             # budget-policy + payment-flow tests (offline, no keys)
npm run build        # typecheck — must pass from a clean clone
cp .env.example .env   # AGENT_PRIVATE_KEY, SELF_AGENT_PAY_API_KEY — local only
npm run status         # wallet balances + ERC-8004 identity count (read-only)
npm run register       # one-time ERC-8004 registration (owner-run, tagged)
npm run vault          # Agent Vault sign-in leg
npm run job            # buy the searches inside the budget, write the brief
```

## Evidence

Onchain evidence (ERC-8004 registration, the funding swap, every x402 settlement, the produced brief) is collected in `docs/EVIDENCE.md` as the mainnet run completes.

## Honest notes

- The named user is the project owner himself: an independent developer who set up the vault login, funded the wallet from hackathon faucets (0.25 CELO claimed; the USD₮ faucet was drained, so a small CELO→USD₮ swap on Mento substitutes), and received the finished brief. All activity is his agent working for him; no third-party users, volume, or traction are claimed.
- Track 4 (Altana) is **not** part of this entry. The session-grant design was built and quoted, but the onchain grant's fee (≈9.37 CELO) could not be covered by the faucet-only budget, so it was dropped *before any mainnet transaction* rather than worked around. The dropped code is kept, clearly labelled, in `archive/track4-altana/` for transparency.
- The Agent Vault sign-in leg needs the owner's one-time, in-browser setup (account + one saved login + scoped API key, ≈10 minutes). The agent never receives, stores, or logs the owner's real credentials.
