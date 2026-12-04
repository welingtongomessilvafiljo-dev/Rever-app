export const money = (value: number) =>
  value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const today = () => new Date().toLocaleDateString("pt-BR");

export const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** Aceita "2500", "2500,50", "1.500,00" e "12.5". Retorna NaN se inválido. */
export function parseNumber(value: string): number {
  const s = value.trim();
  if (!s) return NaN;
  return s.includes(",") ? Number(s.replace(/\./g, "").replace(",", ".")) : Number(s);
}
