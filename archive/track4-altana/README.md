# ARCHIVED — Track 4 (Altana) design, dropped before any mainnet run

This directory holds the Altana session-key design from CapAgent's original
two-track plan (grant a capped, allowlisted, expiring session key onchain via
Altana, then let the agent spend inside it). It is kept in the repo **for
transparency only**:

- **It was never run on mainnet.** No grant transaction was ever sent.
- **Why it was dropped:** the Altana relay's quote for the first session grant
  was ≈ 9.37 CELO (KeyStore key registration is CELO-denominated), while the
  project's entire budget is hackathon faucet funds (0.25 CELO claimed). The
  gap could not be bridged within the faucet-only constraint, so the owner
  dropped Track 4 and this entry is **Track 2 only**.
- **It is not part of the build.** `@altananetwork/sdk` is not a dependency of
  this project anymore, `tsconfig.json` excludes this directory, and none of
  the submitted entry's claims rely on this code. The submitted budget story
  is the code-enforced policy in `../src/budget.ts`, described as such.
- `quote.mjs` is the read-only script that produced the fee quote above.

Files: `grant.ts` (session grant), `revoke.ts` (session revoke), `quote.mjs`
(fee quote probe).
