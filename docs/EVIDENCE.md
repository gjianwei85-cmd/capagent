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
- [ ] USD₮ faucet: **drained** at claim time (faucet held 0.0052 USD₮ against
  a 0.10 claim). Substituted by a small Mento swap (below).
- [ ] Mento swap CELO → USD₮ (funds the x402 purchases): **blocked —
  verified 2026-12-01 that Mento has no CELO route at all**: every quote
  (CELO → USD₮ and CELO → USDC, tranches 0.05–0.125 CELO) failed with
  "No route found"; the FPMM factory (8 pools) and the BiPoolManager
  (10 exchanges) contain no pool/exchange involving CELO, so no Mento
  CELO → stablecoin path exists. No swap was sent; balances unchanged.
  A non-Mento route (e.g. Uniswap v3 on Celo) is the remaining option.

## Identity

- [x] ERC-8004 registration (`register(agentURI)`, attribution-tagged):
  tx `0x994c17ddd3d44e9051f0aa065b59168335410b55a3f43188934916ac5c267eb8` —
  agentId **10194** — 8004scan https://8004scan.io/agents/celo/10194 —
  registration cost 0.0408 CELO (gas).

## The job run

- [ ] Agent Vault sign-in leg (`npm run vault`): target site _(pending)_,
  completed at _(pending)_ — the agent handled mock tokens only.
- [ ] x402 purchases via the buy gateway (`npm run job`), each $0.005,
  settled through Celo's x402 facilitator:
  - _(pending — one line per settled call, with settlement tx)_
- [ ] Deliverable: `output/brief.md` produced at _(pending)_.

## Budget audit

- Per-call cap $0.01 / daily cap $0.10 (see `src/budget.ts`).
- Total spent in the run: _(pending)_ — every settled payment is recorded in
  the local spend ledger at settlement time.
