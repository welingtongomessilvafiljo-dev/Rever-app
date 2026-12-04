// Variáveis lidas do arquivo .env (veja .env.example).
// Importante: o Expo só injeta variáveis escritas exatamente como process.env.EXPO_PUBLIC_*
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** true quando o .env está preenchido: login e dados passam a usar o Supabase. */
export const isBackendConfigured = SUPABASE_URL.startsWith("http") && SUPABASE_ANON_KEY.length > 0;

/** Botão "Entrar sem login". Coloque false antes de publicar o app. */
export const ALLOW_GUEST = true;
