import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";
import { useToast } from "../components/Toast";
import * as db from "../services/dataService";
import type { AppData, AuthUser, NewGoal, NewPurchase } from "../types";

type DataValue = {
  data: AppData;
  loading: boolean;
  refreshing: boolean;
  savedTotal: number;
  spentTotal: number;
  refresh: () => Promise<void>;
  addPurchase: (input: NewPurchase) => Promise<boolean>;
  addGoal: (input: NewGoal) => Promise<boolean>;
  contribute: (goalId: string, amount: number) => Promise<boolean>;
  removeGoal: (goalId: string) => Promise<boolean>;
  clearAll: () => Promise<boolean>;
};

const DataContext = createContext<DataValue | null>(null);
const EMPTY: AppData = { purchases: [], goals: [] };

export function DataProvider({ user, children }: { user: AuthUser; children: React.ReactNode }) {
  const toast = useToast();
  const [data, setData] = useState<AppData>(EMPTY);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setData(await db.loadData(user));
    } catch (e: any) {
      toast.show(e?.message ?? "Não foi possível carregar seus dados.", "error");
    }
  }, [user, toast]);

  useEffect(() => {
    setLoading(true);
    load().finally(() => setLoading(false));
  }, [load]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  // Executa uma operação e mostra um aviso de erro se falhar
  const run = useCallback(async (fn: () => Promise<void>): Promise<boolean> => {
    try {
      await fn();
      return true;
    } catch (e: any) {
      toast.show(e?.message ?? "Algo deu errado. Tente novamente.", "error");
      return false;
    }
  }, [toast]);

  const addPurchase = useCallback((input: NewPurchase) => run(async () => {
    const item = await db.createPurchase(user, input);
    setData(old => ({ ...old, purchases: [item, ...old.purchases] }));
  }), [run, user]);

  const addGoal = useCallback((input: NewGoal) => run(async () => {
    const goal = await db.createGoal(user, input);
    setData(old => ({ ...old, goals: [...old.goals, goal] }));
  }), [run, user]);

  const contribute = useCallback((goalId: string, amount: number) => run(async () => {
    const goal = data.goals.find(g => g.id === goalId);
    if (!goal) return;
    const saved = Math.min(goal.target, goal.saved + amount);
    await db.updateGoalSaved(user, goalId, saved);
    setData(old => ({ ...old, goals: old.goals.map(g => (g.id === goalId ? { ...g, saved } : g)) }));
  }), [run, user, data.goals]);

  const removeGoal = useCallback((goalId: string) => run(async () => {
    await db.deleteGoal(user, goalId);
    setData(old => ({ ...old, goals: old.goals.filter(g => g.id !== goalId) }));
  }), [run, user]);

  const clearAll = useCallback(() => run(async () => {
    await db.clearData(user);
    setData(EMPTY);
  }), [run, user]);

  const savedTotal = useMemo(() => data.purchases.filter(p => p.decision !== "Realizada").reduce((s, p) => s + p.price, 0), [data.purchases]);
  const spentTotal = useMemo(() => data.purchases.filter(p => p.decision === "Realizada").reduce((s, p) => s + p.price, 0), [data.purchases]);

  const value = useMemo(
    () => ({ data, loading, refreshing, savedTotal, spentTotal, refresh, addPurchase, addGoal, contribute, removeGoal, clearAll }),
    [data, loading, refreshing, savedTotal, spentTotal, refresh, addPurchase, addGoal, contribute, removeGoal, clearAll],
  );
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData precisa estar dentro de <DataProvider>");
  return ctx;
}

