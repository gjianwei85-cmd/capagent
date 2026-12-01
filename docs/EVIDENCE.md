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
  Uniswap v3 was tried next (below).
- [ ] Uniswap v3 swap CELO → USD₮/USDC: **also impossible under the
  funding caps — verified 2026-12-01**: the contracts were cross-checked
  against two official Uniswap sources (developers.uniswap.org CELO
  deployments + the governance deployments list) and confirmed onchain
  (Factory `0xAfE208a311B21f13EF87E33A90049fC17A7acDEc`, QuoterV2
  `0x82825d0554fA07f7FC52Ab63c961F330fdEFa8E8`, SwapRouter02
  `0x5615CDAb10dc425a742d643d949a7F474C01abc4`). Five liquid
  CELO/stablecoin pools exist, but every QuoterV2 quote prices CELO at
  ≈ $0.059 (e.g. 0.125 CELO → 0.0073 USD₮, best pool CELO/USD₮ fee 3000,
  `0x1219b06380157f0eA0468F4f714D66e7F89D6956`) — roughly 10× below the
  $0.55–0.65 planning assumption. Reaching even $0.03 out would need
  ≈ 0.51 CELO, more than the wallet holds (0.209207185 CELO) and far
  beyond the ≤ 0.15 CELO-in / ≥ 0.08 CELO-reserve caps, so no swap was
  sent; balances unchanged (0.209207185 CELO / 0 USD₮ / 0 USDC, nonce 1).
  The x402 leg still needs a stablecoin source: more CELO faucet claims
  to swap, or a direct stablecoin transfer to the agent wallet.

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
