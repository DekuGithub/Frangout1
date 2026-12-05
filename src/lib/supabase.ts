import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_URL: string =
  import.meta.env.VITE_SUPABASE_URL ||
  'https://gkydsfgmqkolrdjzpmqj.supabase.co/rest/v1/';
export const SUPABASE_ANON_KEY: string =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'sb_publishable_TOLD9HpUsZ-YfqIxi7VL0Q_YyvF_9HA';

const RESOLVED_SUPABASE_URL = SUPABASE_URL.replace(/\/rest\/v1\/?$/i, '').replace(
  /\/+$/,
  ''
);

export const isSupabaseConfigured: boolean =
  /^https?:\/\//i.test(RESOLVED_SUPABASE_URL) &&
  SUPABASE_URL !== 'YOUR_SUPABASE_URL' &&
  SUPABASE_ANON_KEY !== 'YOUR_SUPABASE_ANON_KEY' &&
  SUPABASE_ANON_KEY.trim().length > 0;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(RESOLVED_SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

export class FrangoutServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FrangoutServiceError';
  }
}

export function assertOnlineAndConfigured(isOffline: boolean): SupabaseClient {
  if (isOffline) {
    throw new FrangoutServiceError(
      "You're offline. Check your connection and try again."
    );
  }
  if (!supabase || !isSupabaseConfigured) {
    throw new FrangoutServiceError(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_ANON_KEY in src/lib/supabase.ts.'
    );
  }
  return supabase;
}

export function formatSupabaseError(err: unknown): string {
  if (err instanceof Error && err.message) {
    return err.message;
  }
  if (
    typeof err === 'object' &&
    err !== null &&
    'message' in err &&
    typeof (err as { message: unknown }).message === 'string'
  ) {
    return (err as { message: string }).message;
  }
  return 'Something went wrong while contacting Supabase. Please try again.';
}
