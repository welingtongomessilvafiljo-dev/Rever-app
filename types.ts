export type PurchaseDecision = "Realizada" | "Adiada" | "Cancelada";

export type Purchase = {
  id: string;
  name: string;
  price: number;
  date: string;
  decision: PurchaseDecision;
};

export type Goal = {
  id: string;
  name: string;
  target: number;
  saved: number;
};

export type AppData = {
  purchases: Purchase[];
  goals: Goal[];
};

export type NewPurchase = { name: string; price: number; decision: PurchaseDecision };
export type NewGoal = { name: string; target: number; saved: number };

export type Tab = "Início" | "Analisar" | "Metas" | "Histórico" | "Mais";

/** supabase = conta real no banco · local = conta de teste só neste aparelho · guest = sem login */
export type AuthMode = "supabase" | "local" | "guest";

export type AuthUser = {
  id: string;
  email: string | null;
  name: string;
  mode: AuthMode;
};
