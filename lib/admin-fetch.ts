/**
 * Wrapper around fetch() that attaches the admin Authorization header.
 *
 * Set NEXT_PUBLIC_ADMIN_TOKEN in sephora-frontend/.env.local to the same
 * value as ADMIN_SECRET on the backend.
 *
 * Note: In a production deployment, additionally protect /admin/* routes at
 * the infrastructure level (VPN, IP allowlist, or Next.js middleware with
 * HTTP Basic Auth) so the token never reaches untrusted clients.
 */

const TOKEN = process.env.NEXT_PUBLIC_ADMIN_TOKEN ?? "";

export function adminHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    "Content-Type": "application/json",
    ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
    ...extra,
  };
}

export async function adminFetch(url: string, init: RequestInit = {}): Promise<Response> {
  return fetch(url, {
    ...init,
    headers: {
      ...adminHeaders(),
      // Allow callers to override individual headers (e.g. omit Content-Type for FormData)
      ...(init.headers as Record<string, string> | undefined ?? {}),
    },
  });
}
