import React, { useState } from "react";
import { Alert, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card, Field, Header, PrimaryButton, SecondaryButton } from "../components/ui";
import { useToast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { GREEN } from "../theme";
import { styles } from "../styles";
import type { Tab } from "../types";
import { money, parseNumber } from "../utils";

const QUESTIONS = ["Eu já estava planejando comprar esse produto?", "Essa compra cabe no meu orçamento?", "Estou comprando por necessidade ou por impulso?"];
const MODE_LABEL = { supabase: "Conta online", local: "Conta local (teste)", guest: "Sem login" } as const;

export function MoreScreen({ onNavigate }: { onNavigate: (t: Tab) => void }) {
  const { user, signOut } = useAuth();
  const { data, savedTotal, spentTotal, clearAll } = useData();
  const toast = useToast();
  const [compareNameA, setCompareNameA] = useState("Produto A");
  const [compareNameB, setCompareNameB] = useState("Produto B");
  const [compareA, setCompareA] = useState("");
  const [compareB, setCompareB] = useState("");
  const [answers, setAnswers] = useState<(number | undefined)[]>([]);

  const a = parseNumber(compareA);
  const b = parseNumber(compareB);
  const canCompare = a > 0 && b > 0;
  const answered = QUESTIONS.every((_, i) => answers[i] !== undefined);

  function confirmSignOut() {
    const guest = user?.mode === "guest";
    Alert.alert(guest ? "Sair do modo visitante" : "Sair da conta", guest ? "Seus dados continuam salvos neste aparelho." : "Você poderá entrar novamente quando quiser.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", onPress: () => { signOut(); } },
    ]);
  }

  function confirmClear() {
    Alert.alert("Apagar todos os dados", "Essa ação não pode ser desfeita. Deseja continuar?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Apagar", style: "destructive", onPress: async () => { if (await clearAll()) toast.show("Dados apagados."); } },
    ]);
  }

  return (
    <View>
      <Header title="Mais ferramentas" subtitle="Outras formas de cuidar das suas escolhas." />

      <Card>
        <View style={styles.accountRow}>
          <View style={styles.accountAvatar}><Ionicons name="person-outline" size={22} color={GREEN} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.accountName}>{user?.mode === "guest" ? "Visitante" : user?.name}</Text>
            {!!user?.email && <Text style={styles.muted}>{user.email}</Text>}
            <View style={styles.badge}><Text style={styles.badgeText}>{user ? MODE_LABEL[user.mode] : ""}</Text></View>
          </View>
        </View>
        <SecondaryButton title={user?.mode === "guest" ? "Sair do modo visitante" : "Sair da conta"} onPress={confirmSignOut} />
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Comparador de produtos</Text>
        <Text style={styles.bodyText}>Compare preços para entender qual opção tem menor custo total.</Text>
        <Field label="Produto A" value={compareNameA} onChangeText={setCompareNameA} placeholder="Produto A" />
        <Field label="Preço do produto A (R$)" value={compareA} onChangeText={setCompareA} placeholder="0,00" keyboardType="decimal-pad" />
        <Field label="Produto B" value={compareNameB} onChangeText={setCompareNameB} placeholder="Produto B" />
        <Field label="Preço do produto B (R$)" value={compareB} onChangeText={setCompareB} placeholder="0,00" keyboardType="decimal-pad" />
        {canCompare && (
          <View style={styles.compareResult}>
            <Text style={styles.compareResultText}>
              {a === b ? "Os dois produtos têm o mesmo preço." : `${a < b ? compareNameA : compareNameB} tem o menor preço (diferença de ${money(Math.abs(a - b))}).`}
            </Text>
          </View>
        )}
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Índice de reflexão</Text>
        <Text style={styles.bodyText}>Responda às perguntas para refletir sobre a intenção da compra. Não é um diagnóstico, apenas uma ferramenta de autoconhecimento.</Text>
        {QUESTIONS.map((q, i) => (
          <View key={q} style={styles.question}>
            <Text style={styles.questionText}>{i + 1}. {q}</Text>
            <View style={styles.answerRow}>
              {(["Sim", "Não"] as const).map((label, j) => {
                const value = j === 0 ? 1 : 0;
                const on = answers[i] === value;
                return (
                  <TouchableOpacity key={label} onPress={() => setAnswers(old => { const next = [...old]; next[i] = value; return next; })} style={[styles.answerButton, on && styles.answerSelected]}>
                    <Text style={[styles.answerText, on && styles.answerTextSelected]}>{label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}
        {answered && (
          <View style={styles.compareResult}>
            <Text style={styles.compareResultText}>Você respondeu {answers.filter(x => x === 1).length} de 3 respostas positivas. Use suas respostas para pensar se este é o melhor momento para comprar.</Text>
          </View>
        )}
        {answers.length > 0 && <TouchableOpacity style={styles.textButton} onPress={() => setAnswers([])}><Text style={styles.muted}>Refazer</Text></TouchableOpacity>}
      </Card>

      <Card style={styles.reportCard}>
        <Text style={styles.cardTitle}>Resumo financeiro</Text>
        <View style={styles.reportLine}><Text style={styles.muted}>Dinheiro preservado</Text><Text style={styles.reportValue}>{money(savedTotal)}</Text></View>
        <View style={styles.reportLine}><Text style={styles.muted}>Compras realizadas</Text><Text style={styles.reportValue}>{money(spentTotal)}</Text></View>
        <View style={styles.reportLine}><Text style={styles.muted}>Metas ativas</Text><Text style={styles.reportValue}>{data.goals.length}</Text></View>
        <PrimaryButton title="Ver relatório detalhado" onPress={() => onNavigate("Início")} />
      </Card>

      <TouchableOpacity style={styles.resetButton} onPress={confirmClear}><Text style={styles.resetText}>Apagar todos os meus dados</Text></TouchableOpacity>
    </View>
  );
}
