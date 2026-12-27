import { createClient } from '@supabase/supabase-js';

// 환경변수는 .env 파일에서 읽습니다. 코드에 키를 직접 쓰지 않습니다.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

// 설정이 없으면 null을 내보내서, 화면에서 설정 안내를 보여줄 수 있게 합니다.
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;
