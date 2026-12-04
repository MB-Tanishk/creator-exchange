import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getAuthCookieOptions, getSupabaseConfig } from "./config";
import { fetchSupabase } from "./fetch";
import type { Database } from "./database.types";

export async function createSupabaseClient(deferredCookieWrites?: Array<() => void>) {
  const config = getSupabaseConfig();
  if (!config) return null;

  const store = await cookies();
  return createServerClient<Database>(config.url, config.key, {
    global: { fetch: fetchSupabase },
    cookieOptions: getAuthCookieOptions(config.url),
    cookies: {
      getAll: () => store.getAll(),
      setAll(changes) {
        const writeCookies = () => {
          for (const { name, value, options } of changes) store.set(name, value, options);
        };
        if (deferredCookieWrites) {
          deferredCookieWrites.push(writeCookies);
          return;
        }
        try {
          writeCookies();
        } catch {
          // Server Components receive refreshed cookies from the proxy.
        }
      },
    },
  });
}
