// Automated tests for CapAgent's payment policy (src/budget.ts) — the gate
// every x402 payment passes through before anything is signed (see the
// three layers wired in src/job.ts). The tests cover the payment flow end
// to end at the policy level: requirement selection (which 402 requirements
// may be paid at all), the per-call cap, the daily cap, and the ledger that
// makes the daily total survive restarts.
//
// No network, no wallet key, no real money. The spend ledger is the one
// shared file the policy touches, so the suite backs it up before running
// and restores it afterwards (the ledger is git-ignored; a test run must
// never leak entries into the real record).
import { after, describe, it } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import type { PaymentRequirements } from "@x402/fetch";
import {
  ACCEPTED_ASSETS,
  CHAIN_ID,
  DAILY_SPEND_CAP,
  NETWORK_V1,
  NETWORK_V2,
  PER_CALL_CAP,
  USDC_CELO,
  USDT_CELO,
} from "../src/config.js";
import {
  assertWithinBudget,
  isPayableRequirement,
  recordSpend,
  remainingToday,
  requirementAmount,
  spentToday,
  type SpendEntry,
} from "../src/budget.js";

const LEDGER = new URL("../.spend-ledger.json", import.meta.url).pathname;
const backup = existsSync(LEDGER) ? readFileSync(LEDGER) : null;
after(() => {
  if (backup !== null) writeFileSync(LEDGER, backup);
  else if (existsSync(LEDGER)) unlinkSync(LEDGER);
});

function setLedger(entries: SpendEntry[]): void {
  writeFileSync(LEDGER, JSON.stringify({ entries }, null, 2));
}

function entry(amount: string, ts: string, asset: string = USDT_CELO): SpendEntry {
  return { ts, label: "test", asset, amount };
}

const todayIso = new Date().toISOString();
const oldIso = "2026-12-01T00:00:00.000Z";

/** A fake 402 requirement; cast because the real type has many more fields. */
function req(partial: Record<string, unknown>): PaymentRequirements {
  return partial as unknown as PaymentRequirements;
}

describe("config", () => {
  it("is Celo mainnet with the two accepted stablecoins", () => {
    assert.equal(CHAIN_ID, 42220);
    assert.deepEqual([...ACCEPTED_ASSETS], [USDT_CELO, USDC_CELO]);
    assert.equal(DAILY_SPEND_CAP, 100_000n); // $0.10 / UTC day
    assert.equal(PER_CALL_CAP, 10_000n); // $0.01 / single payment
    assert.ok(DAILY_SPEND_CAP > PER_CALL_CAP);
  });
});

describe("requirementAmount", () => {
  it("reads v2 `amount` and v1 `maxAmountRequired`", () => {
    assert.equal(requirementAmount(req({ amount: "5000" })), 5_000n);
    assert.equal(requirementAmount(req({ maxAmountRequired: "5000" })), 5_000n);
    assert.equal(requirementAmount(req({})), 0n);
  });
});

describe("isPayableRequirement (the agent's payment-selection policy)", () => {
  it("accepts a $0.005 USDt requirement on Celo (v2)", () => {
    assert.equal(
      isPayableRequirement(req({ network: NETWORK_V2, asset: USDT_CELO, amount: "5000" })),
      true,
    );
  });

  it("accepts a v1 requirement at exactly the per-call cap", () => {
    assert.equal(
      isPayableRequirement(
        req({ network: NETWORK_V1, asset: USDC_CELO, maxAmountRequired: "10000" }),
      ),
      true,
    );
  });

  it("rejects a non-Celo network", () => {
    assert.equal(
      isPayableRequirement(req({ network: "eip155:1", asset: USDT_CELO, amount: "5000" })),
      false,
    );
  });

  it("rejects an asset outside the accepted stablecoins", () => {
    assert.equal(
      isPayableRequirement(
        req({
          network: NETWORK_V2,
          asset: "0x0000000000000000000000000000000000000000",
          amount: "5000",
        }),
      ),
      false,
    );
  });

  it("rejects an amount over the per-call cap", () => {
    assert.equal(
      isPayableRequirement(req({ network: NETWORK_V2, asset: USDT_CELO, amount: "10001" })),
      false,
    );
  });
});

describe("assertWithinBudget (the pre-signing gate)", () => {
  it("accepts a $0.005 payment against an empty ledger", () => {
    setLedger([]);
    assert.doesNotThrow(() => assertWithinBudget(USDT_CELO, 5_000n));
  });

  it("rejects an unaccepted asset", () => {
    setLedger([]);
    assert.throws(
      () => assertWithinBudget("0x0000000000000000000000000000000000000000", 5_000n),
      /not an accepted stablecoin/,
    );
  });

  it("rejects a payment over the per-call cap", () => {
    setLedger([]);
    assert.throws(() => assertWithinBudget(USDT_CELO, 20_000n), /per-call cap/);
  });

  it("rejects a payment that would breach the remaining daily budget", () => {
    setLedger([entry("95000", todayIso)]); // $0.095 spent, $0.005 left
    assert.equal(remainingToday(), 5_000n);
    assert.doesNotThrow(() => assertWithinBudget(USDT_CELO, 5_000n));
    assert.throws(() => assertWithinBudget(USDT_CELO, 6_000n), /remaining daily budget/);
  });
});

describe("spend ledger", () => {
  it("counts only today's entries toward the daily total", () => {
    setLedger([entry("5000", todayIso), entry("40000", oldIso)]);
    assert.equal(spentToday(), 5_000n);
    assert.equal(remainingToday(), 95_000n);
  });

  it("recordSpend persists and is counted immediately", () => {
    setLedger([]);
    recordSpend(entry("5000", todayIso));
    assert.equal(spentToday(), 5_000n);
  });
});
