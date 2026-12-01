// Minimal local typings for the optional Agent Vault SDK.
// The real package is a vendor tarball (see package.json optionalDependencies
// and src/vault-signin.ts); it is not part of the core install, so these
// declarations keep `npm run typecheck` green without it. They mirror only
// the surface vault-signin.ts uses.
declare module "@agentvault/playwright" {
  export interface VaultLoginTokens {
    email?: string;
    password?: string;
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
        goto(url: string): Promise<unknown>;
        fill(selector: string, value: string): Promise<void>;
      }>;
      close(): Promise<void>;
    }>;
  };
}
