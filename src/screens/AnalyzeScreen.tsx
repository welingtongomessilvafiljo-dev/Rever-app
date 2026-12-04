import React, { useState } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card, Field, Header, PrimaryButton, SecondaryButton } from "../components/ui";
import { useToast } from "../components/Toast";
import { useData } from "../context/DataContext";
import { GREEN } from "../theme";
import { styles } from "../styles";
import type { PurchaseDecision } from "../types";
import { money, parseNumber } from "../utils";

export function AnalyzeScreen() {
  const { data, addPurchase, contribute } = useData();
  const toast = useToast();
  const [product, setProduct] = useState("");
  const [price, setPrice] = useState("");
  const [installments, setInstallments] = useState("1");
  const [analysis, setAnalysis] = useState(false);
  const [goalId, setGoalId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const parsedPrice = parseNumber(price);
  const validPrice = Number.isFinite(parsedPrice) && parsedPrice > 0;
  const parsedInstallments = Math.max(1, Math.floor(Number(installments) || 1));
  const installmentValue = validPrice ? parsedPrice / parsedInstallments : 0;
  const chosenGoal = data.goals.find(g => g.id === goalId);

  function analyze() {
    if (!product.trim() || !validPrice) {
      Alert.alert("Confira os dados", "Informe o produto e o preço.");
      return;
    }
    setAnalysis(true);
  }

  async function save(decision: PurchaseDecision) {
    if (!product.trim() || !validPrice || saving) return;
    setSaving(true);
    const ok = await addPurchase({ name: product.trim(), price: parsedPrice, decision });
    if (ok) {
      // Se escolheu uma meta e decidiu não comprar, o valor vai direto para ela
      if (decision === "Cancelada" && chosenGoal) await contribute(chosenGoal.id, parsedPrice);
      toast.show(
        decision === "Realizada" ? "Compra adicionada ao histórico."
          : chosenGoal && decision === "Cancelada" ? `${money(parsedPrice)} enviados para "${chosenGoal.name}" 🎯`
          : `${money(parsedPrice)} registrados como dinheiro preservado 🌱`,
      );
      setProduct(""); setPrice(""); setInstallments("1"); setAnalysis(false); setGoalId(null);
    }
    setSaving(false);
  }

  return (
    <View>
      <Header title="Analisar compra" subtitle="Antes de comprar, veja o impacto no seu planejamento." />
      <Card>
        <Text style={styles.cardTitle}>O que você está pensando em comprar?</Text>
        <Field label="Nome do produto" value={product} onChangeText={setProduct} placeholder="Ex.: Fone de ouvido" />
        <Field label="Preço total (R$)" value={price} onChangeText={v => { setPrice(v); setAnalysis(false); }} placeholder="Ex.: 400,00" keyboardType="decimal-pad" />
        <Field label="Número de parcelas" value={installments} onChangeText={setInstallments} placeholder="1" keyboardType="number-pad" />
        {validPrice && (
          <View style={styles.installmentBox}>
            <Text style={styles.muted}>Valor aproximado por parcela</Text>
            <Text style={styles.installmentValue}>{money(installmentValue)}</Text>
          </View>
        )}
        <PrimaryButton title="Analisar impacto" onPress={analyze} />
      </Card>

      {analysis && (
        <Card>
          <Text style={styles.eyebrow}>SUA ANÁLISE</Text>
          <Text style={styles.analysisPrice}>{money(parsedPrice)}</Text>
          <Text style={styles.cardTitle}>O que esse valor representa?</Text>
          <Text style={styles.bodyText}>Se você decidir não comprar agora, poderá direcionar {money(parsedPrice)} para uma meta ou manter esse dinheiro disponível para outra prioridade.</Text>

          {data.goals.length > 0 && (
            <View style={styles.suggestion}>
              <Ionicons name="flag-outline" color={GREEN} size={20} />
              <View style={{ flex: 1 }}>
                <Text style={styles.suggestionTitle}>Enviar para uma meta? (opcional)</Text>
                <View style={styles.chipRow}>
                  {data.goals.map(g => {
                    const on = g.id === goalId;
                    return (
                      <TouchableOpacity key={g.id} style={[styles.chip, on && styles.chipSelected]} onPress={() => setGoalId(on ? null : g.id)}>
                        <Text style={[styles.chipText, on && styles.chipTextSelected]}>{g.name}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                {chosenGoal && <Text style={[styles.muted, { marginTop: 8 }]}>Faltam {money(Math.max(0, chosenGoal.target - chosenGoal.saved))} para esta meta. Vale se você decidir não comprar.</Text>}
              </View>
            </View>
          )}

          <View style={styles.actionStack}>
            <PrimaryButton title="Adiar compra" onPress={() => save("Adiada")} loading={saving} />
            <SecondaryButton title="Decidi não comprar" onPress={() => save("Cancelada")} disabled={saving} />
            <TouchableOpacity style={styles.textButton} onPress={() => save("Realizada")} disabled={saving}>
              <Text style={styles.muted}>Registrar como compra realizada</Text>
            </TouchableOpacity>
          </View>
        </Card>
      )}

      <Card style={styles.noteCard}>
        <Ionicons name="information-circle-outline" size={19} color={GREEN} />
        <Text style={styles.noteText}>O Rever ajuda você a refletir. A decisão final é sempre sua, sem julgamentos.</Text>
      </Card>
    </View>
  );
}
