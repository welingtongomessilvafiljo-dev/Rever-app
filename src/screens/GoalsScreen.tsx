import React, { useState } from "react";
import { Alert, Modal, Text, TextInput, TouchableOpacity, View } from "react-native";
import { Card, Empty, Field, GoalCard, Header, PrimaryButton, SectionTitle } from "../components/ui";
import { useToast } from "../components/Toast";
import { useData } from "../context/DataContext";
import { styles } from "../styles";
import { money, parseNumber } from "../utils";

export function GoalsScreen() {
  const { data, addGoal, contribute, removeGoal } = useData();
  const toast = useToast();
  const [name, setName] = useState("");
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [amount, setAmount] = useState("");

  const selected = data.goals.find(g => g.id === selectedId);

  async function create() {
    const t = parseNumber(target);
    const s = saved.trim() ? parseNumber(saved) : 0;
    if (!name.trim() || !Number.isFinite(t) || t <= 0 || !Number.isFinite(s) || s < 0) {
      Alert.alert("Confira os dados", "Preencha o nome, o valor da meta e um valor economizado válido.");
      return;
    }
    setCreating(true);
    const ok = await addGoal({ name: name.trim(), target: t, saved: Math.min(s, t) });
    setCreating(false);
    if (ok) {
      setName(""); setTarget(""); setSaved("");
      toast.show("Meta criada! 🎯");
    }
  }

  async function confirmContribution() {
    const value = parseNumber(amount);
    if (!selected || !Number.isFinite(value) || value <= 0) {
      Alert.alert("Valor inválido", "Informe um valor maior que zero.");
      return;
    }
    const goal = selected;
    setSelectedId(null);
    setAmount("");
    const ok = await contribute(goal.id, value);
    if (ok) toast.show(goal.saved + value >= goal.target ? `Meta "${goal.name}" concluída! 🎉` : `${money(value)} adicionados a "${goal.name}"`);
  }

  function confirmDelete(id: string, goalName: string) {
    Alert.alert("Excluir meta", `Deseja excluir "${goalName}"?`, [
      { text: "Cancelar", style: "cancel" },
      { text: "Excluir", style: "destructive", onPress: async () => { if (await removeGoal(id)) toast.show("Meta excluída."); } },
    ]);
  }

  return (
    <View>
      <Modal visible={selectedId !== null} transparent animationType="fade" onRequestClose={() => setSelectedId(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.cardTitle}>Adicionar economia</Text>
            <Text style={styles.bodyText}>Quanto deseja acrescentar a "{selected?.name}"?</Text>
            <TextInput
              value={amount} onChangeText={setAmount} placeholder="Ex.: 50,00" placeholderTextColor="#A0AAA3"
              keyboardType="decimal-pad" style={styles.input} autoFocus onSubmitEditing={confirmContribution}
            />
            <PrimaryButton title="Salvar valor" onPress={confirmContribution} />
            <TouchableOpacity style={styles.modalCancel} onPress={() => setSelectedId(null)}><Text style={styles.muted}>Cancelar</Text></TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Header title="Minhas metas" subtitle="Cada pequena economia aproxima você do seu objetivo." />
      <Card>
        <Text style={styles.cardTitle}>Criar uma meta</Text>
        <Field label="Nome do objetivo" value={name} onChangeText={setName} placeholder="Ex.: Viagem, celular..." />
        <Field label="Valor necessário (R$)" value={target} onChangeText={setTarget} placeholder="Ex.: 2500" keyboardType="decimal-pad" />
        <Field label="Quanto já economizou? (R$)" value={saved} onChangeText={setSaved} placeholder="Ex.: 300" keyboardType="decimal-pad" />
        <PrimaryButton title="Adicionar meta" onPress={create} loading={creating} />
      </Card>
      <SectionTitle>Seus objetivos</SectionTitle>
      {data.goals.length
        ? data.goals.map(g => <GoalCard key={g.id} goal={g} onAdd={() => { setSelectedId(g.id); setAmount(""); }} onDelete={() => confirmDelete(g.id, g.name)} />)
        : <Empty title="Nenhuma meta cadastrada" subtitle="Adicione um objetivo para começar a acompanhar seu progresso." />}
    </View>
  );
}
