import { supabase } from "../lib/supabase";
import { ACCOUNTS_KEY, SESSION_KEY, readJSON, removeKey, writeJSON } from "../storage";
import type { AuthUser } from "../types";
import { uid } from "../utils";

/**
 * Camada de autenticação.
 * - Com o .env do Supabase preenchido: contas reais no Supabase Auth.
 * - Sem .env: contas de TESTE guardadas só neste aparelho (não use em produção).
 * - Visitante: entra sem conta; dados ficam só no aparelho.
 * As telas só chamam estas funções, então trocar de banco no futuro não mexe nelas.
 */

type LocalAccount = { id: string; name: string; email: string; passwordHash: string };
export type SignUpResult = { user: AuthUser | null; needsEmailConfirmation: boolean };

const GUEST: AuthUser = { id: "guest", email: null, name: "Visitante", mode: "guest" };

// Hash simples, apenas para o modo local de testes. NÃO é seguro; o Supabase cuida disso de verdade.
function weakHash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(16);
}

const normalizeEmail = (email: string) => email.trim().toLowerCase();

function fromSupabase(u: { id: string; email?: string | null; user_metadata?: Record<string, any> }): AuthUser {
  const email = u.email ?? null;
  const name = (u.user_metadata?.name as string | undefined) || email?.split("@")[0] || "Você";
  return { id: u.id, email, name, mode: "supabase" };
}

export function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Este e-mail já tem cadastro. Tente entrar.";
  if (m.includes("email not confirmed")) return "Confirme seu e-mail antes de entrar (veja sua caixa de entrada).";
  if (m.includes("at least 6")) return "A senha precisa ter pelo menos 6 caracteres.";
  if (m.includes("invalid format") || m.includes("valid email")) return "Informe um e-mail válido.";
  if (m.includes("rate limit")) return "Muitas tentativas. Aguarde um pouco e tente de novo.";
  if (m.includes("network") || m.includes("fetch")) return "Sem conexão com o servidor. Verifique sua internet.";
  return message;
}

export async function restoreSession(): Promise<AuthUser | null> {
  const stored = await readJSON<AuthUser | null>(SESSION_KEY, null);
  if (stored) return stored; // visitante ou conta local
  if (supabase) {
    const { data } = await supabase.auth.getSession();
    if (data.session?.user) return fromSupabase(data.session.user);
  }
  return null;
}

export async function signIn(email: string, password: string): Promise<AuthUser> {
  const cleanEmail = normalizeEmail(email);
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
    if (error || !data.user) throw new Error(translateAuthError(error?.message ?? "Não foi possível entrar."));
    return fromSupabase(data.user);
  }
  const accounts = await readJSON<LocalAccount[]>(ACCOUNTS_KEY, []);
  const account = accounts.find(a => a.email === cleanEmail);
  if (!account || account.passwordHash !== weakHash(password)) throw new Error("E-mail ou senha incorretos.");
  const user: AuthUser = { id: account.id, email: account.email, name: account.name, mode: "local" };
  await writeJSON(SESSION_KEY, user);
  return user;
}

export async function signUp(name: string, email: string, password: string): Promise<SignUpResult> {
  const cleanEmail = normalizeEmail(email);
  const cleanName = name.trim();
  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { name: cleanName } },
    });
    if (error) throw new Error(translateAuthError(error.message));
    // Se a confirmação por e-mail estiver ligada no Supabase, ainda não existe sessão.
    if (!data.session || !data.user) return { user: null, needsEmailConfirmation: true };
    return { user: fromSupabase(data.user), needsEmailConfirmation: false };
  }
  const accounts = await readJSON<LocalAccount[]>(ACCOUNTS_KEY, []);
  if (accounts.some(a => a.email === cleanEmail)) throw new Error("Este e-mail já tem cadastro. Tente entrar.");
  const account: LocalAccount = { id: `local-${uid()}`, name: cleanName, email: cleanEmail, passwordHash: weakHash(password) };
  await writeJSON(ACCOUNTS_KEY, [...accounts, account]);
  const user: AuthUser = { id: account.id, email: account.email, name: account.name, mode: "local" };
  await writeJSON(SESSION_KEY, user);
  return { user, needsEmailConfirmation: false };
}

export async function signInAsGuest(): Promise<AuthUser> {
  await writeJSON(SESSION_KEY, GUEST);
  return GUEST;
}

export async function signOut(user: AuthUser): Promise<void> {
  if (user.mode === "supabase" && supabase) await supabase.auth.signOut();
  else await removeKey(SESSION_KEY);
}

/** Avisa quando o Supabase encerra a sessão sozinho (ex.: token expirado). */
export function onSupabaseSignedOut(callback: () => void): () => void {
  if (!supabase) return () => {};
  const { data } = supabase.auth.onAuthStateChange(event => {
    if (event === "SIGNED_OUT") callback();
  });
  return () => data.subscription.unsubscribe();
}
