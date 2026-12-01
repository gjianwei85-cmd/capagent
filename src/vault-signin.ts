// Agent-side (Track 2 sign-in leg): signs in to a website through Agent Vault.
// The agent only ever handles mock tokens (av_login_*); Agent Vault's proxy
// substitutes the real credentials at fill time, so the owner's password
// never reaches this process, this repo, or any log. Requires the owner's
// one-time dashboard setup: a saved login for the target site + a scoped API
// key in env (SELF_AGENT_PAY_API_KEY). Package: @agentvault/playwright
// (optional dependency, installed from the vendor tarball
// https://app.agentvault.io/sdk/agentvault-playwright.tgz).
import { chromium, tokensForUrl } from "@agentvault/playwright";

const TARGET = process.env.VAULT_TARGET_URL ?? "https://www.quora.com/";

async function main() {
  const { logins } = await tokensForUrl(TARGET);
  if (!logins?.length) throw new Error(`No Agent Vault login saved for ${TARGET} — owner setup required`);
  const login = logins[0];
  const browser = await chromium.launch(); // one proxy session = one signed-in browser
  const page = await browser.newPage();
  await page.goto(TARGET);
  // Site-specific fill steps are finalized per target site; the pattern is:
  //   await page.fill(<email field>, login.tokens.email)
  //   await page.fill(<password field>, login.tokens.password)
  //   if (login.hasTotp) await page.fill(<code field>, login.tokens.totp)
  console.log("session opened; login token handle:", login.tokens ? "received (mock tokens only)" : "none");
  await browser.close();
}

main().catch((e) => { console.error(e); process.exit(1); });
