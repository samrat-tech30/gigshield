import { createClient } from "@supabase/supabase-js";

function getAuthHeader(request) {
  return request?.headers?.get("authorization") || "";
}

function getBearerToken(request) {
  const authHeader = getAuthHeader(request);
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match?.[1] || null;
}

export function createSupabaseServerClient(request) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error("Missing Supabase environment variables");
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        Authorization: getAuthHeader(request),
      },
    },
  });
}

export async function getCurrentUser(supabase, request) {
  const token = getBearerToken(request);
  const { data, error } = token ? await supabase.auth.getUser(token) : await supabase.auth.getUser();

  if (error || !data?.user) {
    return { user: null, error: error || new Error("Not authenticated") };
  }

  return { user: data.user, error: null };
}
