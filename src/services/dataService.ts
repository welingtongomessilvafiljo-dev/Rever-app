import { supabase } from "../lib/supabase";
import { readLocalData, writeLocalData } from "../storage";
import type { AppData, AuthUser, Goal, NewGoal, NewPurchase, Purchase, PurchaseDecision } from "../types";
import { uid, today } from "../utils";

/**
 * Camada de dados. Cada função escolhe sozinha entre:
 *  - Supabase (usuário com conta real) → tabelas `purchases` e `goals` (veja supabase/schema.sql)
 *  - AsyncStorage (visitante / conta local)
 * As telas nunca falam direto com o banco.
 */

function client() {
  if (!supabase) throw new Error("Supabase não configurado.");
  return supabase;
}

const isRemote = (user: AuthUser) => user.mode === "supabase";

const toPurchase = (r: any): Purchase => ({
  id: String(r.id),
  name: String(r.name),
  price: Number(r.price),
  decision: r.decision as PurchaseDecision,
  date: new Date(r.created_at).toLocaleDateString("pt-BR"),
});

const toGoal = (r: any): Goal => ({
  id: String(r.id),
  name: String(r.name),
  target: Number(r.target),
  saved: Number(r.saved),
});

export async function loadData(user: AuthUser): Promise<AppData> {
  if (!isRemote(user)) return readLocalData(user.id);
  const sb = client();
  const [p, g] = await Promise.all([
    sb.from("purchases").select("*").order("created_at", { ascending: false }),
    sb.from("goals").select("*").order("created_at", { ascending: true }),
  ]);
  if (p.error) throw new Error(p.error.message);
  if (g.error) throw new Error(g.error.message);
  return { purchases: (p.data ?? []).map(toPurchase), goals: (g.data ?? []).map(toGoal) };
}

export async function createPurchase(user: AuthUser, input: NewPurchase): Promise<Purchase> {
  if (isRemote(user)) {
    const { data, error } = await client().from("purchases").insert(input).select().single();
    if (error) throw new Error(error.message);
    return toPurchase(data);
  }
  const item: Purchase = { id: uid(), date: today(), ...input };
  const current = await readLocalData(user.id);
  await writeLocalData(user.id, { ...current, purchases: [item, ...current.purchases] });
  return item;
}

export async function createGoal(user: AuthUser, input: NewGoal): Promise<Goal> {
  if (isRemote(user)) {
    const { data, error } = await client().from("goals").insert(input).select().single();
    if (error) throw new Error(error.message);
    return toGoal(data);
  }
  const goal: Goal = { id: uid(), ...input };
  const current = await readLocalData(user.id);
  await writeLocalData(user.id, { ...current, goals: [...current.goals, goal] });
  return goal;
}

export async function updateGoalSaved(user: AuthUser, goalId: string, saved: number): Promise<void> {
  if (isRemote(user)) {
    const { error } = await client().from("goals").update({ saved }).eq("id", goalId);
    if (error) throw new Error(error.message);
    return;
  }
  const current = await readLocalData(user.id);
  await writeLocalData(user.id, { ...current, goals: current.goals.map(g => (g.id === goalId ? { ...g, saved } : g)) });
}

export async function deleteGoal(user: AuthUser, goalId: string): Promise<void> {
  if (isRemote(user)) {
    const { error } = await client().from("goals").delete().eq("id", goalId);
    if (error) throw new Error(error.message);
    return;
  }
  const current = await readLocalData(user.id);
  await writeLocalData(user.id, { ...current, goals: current.goals.filter(g => g.id !== goalId) });
}

export async function clearData(user: AuthUser): Promise<void> {
  if (isRemote(user)) {
    const sb = client();
    // O Supabase exige um filtro no delete; a política RLS garante que só apaga as linhas do próprio usuário.
    const nil = "00000000-0000-0000-0000-000000000000";
    const [a, b] = await Promise.all([sb.from("purchases").delete().neq("id", nil), sb.from("goals").delete().neq("id", nil)]);
    if (a.error) throw new Error(a.error.message);
    if (b.error) throw new Error(b.error.message);
    return;
  }
  await writeLocalData(user.id, { purchases: [], goals: [] });
}
