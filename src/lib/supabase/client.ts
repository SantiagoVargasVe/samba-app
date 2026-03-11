import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Ensure a single Supabase client instance across HMR reloads.
function getSupabaseClient(): SupabaseClient {
  const globalKey = '__SUPABASE_CLIENT__' as const;
  const g = globalThis as unknown as Record<string, SupabaseClient>;

  if (!g[globalKey]) {
    g[globalKey] = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        lock: async (_name: string, _acquireTimeout: number, fn: () => Promise<any>) => {
          return fn();
        },
      },
    });
  }
  return g[globalKey];
}

export const supabase = getSupabaseClient();

// ---------------------------------------------------------------------------
// Direct REST helper — bypasses the PostgREST JS client which intermittently
// hangs with the sb_publishable_ key format. Auth (GoTrue) still uses the
// Supabase JS client which works reliably.
// ---------------------------------------------------------------------------

async function getAuthHeaders(): Promise<Record<string, string>> {
  const { data: { session } } = await supabase.auth.getSession();
  const headers: Record<string, string> = {
    'apikey': SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
  };
  if (session?.access_token) {
    headers['Authorization'] = `Bearer ${session.access_token}`;
  }
  return headers;
}

export interface QueryResult<T> {
  data: T | null;
  error: { message: string; code?: string } | null;
}

/**
 * Direct REST query to Supabase PostgREST.
 * Use instead of supabase.from() for reliable data operations.
 */
export async function query<T = unknown>(
  table: string,
  params: string = '',
  options: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
    single?: boolean;
  } = {}
): Promise<QueryResult<T>> {
  const { method = 'GET', body, headers: extraHeaders = {}, single = false } = options;
  const authHeaders = await getAuthHeaders();

  const url = `${SUPABASE_URL}/rest/v1/${table}${params ? '?' + params : ''}`;

  const res = await fetch(url, {
    method,
    headers: {
      ...authHeaders,
      ...extraHeaders,
      ...(single ? { 'Accept': 'application/vnd.pgrst.object+json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    return { data: null, error: { message: err.message, code: err.code } };
  }

  // 204 No Content
  if (res.status === 204) {
    return { data: null, error: null };
  }

  const data = await res.json();
  return { data: data as T, error: null };
}

/**
 * Upsert helper: POST with Prefer: resolution=merge-duplicates
 */
export async function upsert<T = unknown>(
  table: string,
  record: unknown,
  options: { select?: string; single?: boolean } = {}
): Promise<QueryResult<T>> {
  const { select = '*', single = true } = options;
  const authHeaders = await getAuthHeaders();

  const url = `${SUPABASE_URL}/rest/v1/${table}?select=${select}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...authHeaders,
      'Prefer': 'return=representation,resolution=merge-duplicates',
      ...(single ? { 'Accept': 'application/vnd.pgrst.object+json' } : {}),
    },
    body: JSON.stringify(record),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    return { data: null, error: { message: err.message, code: err.code } };
  }

  const data = await res.json();
  return { data: data as T, error: null };
}

/**
 * Insert helper: POST with return=representation
 */
export async function insert<T = unknown>(
  table: string,
  record: unknown,
  options: { select?: string; single?: boolean } = {}
): Promise<QueryResult<T>> {
  const { select = '*', single = true } = options;
  const authHeaders = await getAuthHeaders();

  const url = `${SUPABASE_URL}/rest/v1/${table}?select=${select}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      ...authHeaders,
      'Prefer': 'return=representation',
      ...(single ? { 'Accept': 'application/vnd.pgrst.object+json' } : {}),
    },
    body: JSON.stringify(record),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    return { data: null, error: { message: err.message, code: err.code } };
  }

  const data = await res.json();
  return { data: data as T, error: null };
}

/**
 * Update helper: PATCH with return=representation
 */
export async function update<T = unknown>(
  table: string,
  params: string,
  record: unknown,
  options: { select?: string; single?: boolean } = {}
): Promise<QueryResult<T>> {
  const { select = '*', single = true } = options;
  const authHeaders = await getAuthHeaders();

  const url = `${SUPABASE_URL}/rest/v1/${table}?${params}&select=${select}`;

  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      ...authHeaders,
      'Prefer': 'return=representation',
      ...(single ? { 'Accept': 'application/vnd.pgrst.object+json' } : {}),
    },
    body: JSON.stringify(record),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    return { data: null, error: { message: err.message, code: err.code } };
  }

  const data = await res.json();
  return { data: data as T, error: null };
}

/**
 * Delete helper
 */
export async function del(table: string, params: string): Promise<QueryResult<null>> {
  const authHeaders = await getAuthHeaders();
  const url = `${SUPABASE_URL}/rest/v1/${table}?${params}`;

  const res = await fetch(url, {
    method: 'DELETE',
    headers: authHeaders,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    return { data: null, error: { message: err.message, code: err.code } };
  }

  return { data: null, error: null };
}

/**
 * RPC (stored procedure) helper
 */
export async function rpc<T = unknown>(
  fn: string,
  params: Record<string, unknown> = {}
): Promise<QueryResult<T>> {
  const authHeaders = await getAuthHeaders();
  const url = `${SUPABASE_URL}/rest/v1/rpc/${fn}`;

  const res = await fetch(url, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify(params),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    return { data: null, error: { message: err.message, code: err.code } };
  }

  if (res.status === 204 || res.headers.get('content-length') === '0') {
    return { data: null, error: null };
  }

  const text = await res.text();
  if (!text) return { data: null, error: null };
  return { data: JSON.parse(text) as T, error: null };
}
