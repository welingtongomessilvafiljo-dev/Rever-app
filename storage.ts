import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AppData } from "./types";

const LEGACY_KEY = "@rever:data:v1"; // chave da versão anterior do app (antes do login)
export const SESSION_KEY = "@rever:session";
export const ACCOUNTS_KEY = "@rever:local-accounts";
export const dataKey = (userId: string) => `@rever:data:${userId}`;

export async function readJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export async function writeJSON(key: string, value: unknown): Promise<void> {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function removeKey(key: string): Promise<void> {
  await AsyncStorage.removeItem(key);
}

/** Dados locais de um usuário. O visitante herda os dados da versão anterior do app, se existirem. */
export async function readLocalData(userId: string): Promise<AppData> {
  const current = await readJSON<AppData | null>(dataKey(userId), null);
  if (current) return current;
  if (userId === "guest") {
    const legacy = await readJSON<AppData | null>(LEGACY_KEY, null);
    if (legacy) return legacy;
  }
  return { purchases: [], goals: [] };
}

export async function writeLocalData(userId: string, data: AppData): Promise<void> {
  await writeJSON(dataKey(userId), data);
}
