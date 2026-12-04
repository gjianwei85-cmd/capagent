// Minimal local typings for the optional Agent Vault SDK.
// The real package is a vendor tarball (see package.json optionalDependencies
// and src/vault-signin.ts); it is not part of the core install, so these
// declarations keep `npm run typecheck` green without it. They mirror only
// the surface vault-signin.ts uses — keep them in sync with that file: a
// drift here is exactly what broke `npm run typecheck` from a clean clone
// (AskBots round 2, 2026-12-03).
declare module "@agentvault/playwright" {
  export interface VaultLoginTokens {
    username: string;
    password: string;
    email?: string;
    totp?: string;
  }
  export interface VaultLogin {
    tokens?: VaultLoginTokens;
    hasTotp?: boolean;
  }
  export function tokensForUrl(url: string): Promise<{ logins?: VaultLogin[] }>;
  export const chromium: {
    launch(options?: Record<string, unknown>): Promise<{
      newPage(): Promise<{
        goto(url: string, options?: { waitUntil?: string }): Promise<unknown>;
        waitForSelector(selector: string, options?: { timeout?: number }): Promise<unknown>;
        fill(selector: string, value: string): Promise<void>;
        press(selector: string, key: string): Promise<void>;
        observe(): Promise<unknown>;
      }>;
      close(): Promise<void>;
    }>;
  };
}
