import { createClient } from '@supabase/supabase-js';

// Read-only client for the public pages. It never touches cookies, so Next can build the
// pages once and serve them from the CDN (reading cookies made every visit render from
// scratch, ~1s of waiting). Data is refreshed every 5 minutes, and at once after a price
// or product change (see lib/refresh-site.ts).
export const CATALOG_REVALIDATE = 300;

export function createPublicClient() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (input: RequestInfo | URL, init?: RequestInit) =>
        fetch(input, { ...init, next: { revalidate: CATALOG_REVALIDATE } } as RequestInit),
    },
  });
}
