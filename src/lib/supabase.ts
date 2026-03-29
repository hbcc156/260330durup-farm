import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();

/** URL·anon 키가 모두 있을 때만 DB 연결 (없으면 랜딩은 기본 문구만 표시) */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

function fetchNoStore(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<Response> {
  return fetch(input, {
    ...init,
    cache: "no-store",
  });
}

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      global: { fetch: fetchNoStore },
    })
  : null;

export type ReservationStatus = "신규" | "확인중" | "완료";

export type Reservation = {
  readonly id: string;
  readonly created_at: string;
  readonly name: string;
  readonly phone: string;
  readonly product: string;
  readonly message: string;
  readonly status: ReservationStatus;
  readonly postal_code?: string | null;
  readonly address?: string | null;
};
