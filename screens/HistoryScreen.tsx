import React, { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card, Empty, Header } from "../components/ui";
import { useData } from "../context/DataContext";
import { GREEN } from "../theme";
import { styles } from "../styles";
import { money } from "../utils";

const FILTERS = ["Todas", "Realizada", "Adiada", "Cancelada"] as const;

export function HistoryScreen() {
  const { data, savedTotal } = useData();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("Todas");
  const list = filter === "Todas" ? data.purchases : data.purchases.filter(p => p.decision === filter);
  return (
    <View>
      <Header title="Histórico" subtitle="Acompanhe as decisões que você registrou." />
      <View style={styles.statsRow}>
        <Card style={styles.statCard}><Text style={styles.statLabel}>Preservado</Text><Text style={[styles.statValue, { color: GREEN }]}>{money(savedTotal)}</Text></Card>
        <Card style={styles.statCard}><Text style={styles.statLabel}>Compras feitas</Text><Text style={styles.statValue}>{data.purchases.filter(p => p.decision === "Realizada").length}</Text></Card>
      </View>
      <View style={[styles.chipRow, { marginTop: 0, marginBottom: 14 }]}>
        {FILTERS.map(f => (
          <TouchableOpacity key={f} style={[styles.chip, filter === f && styles.chipSelected]} onPress={() => setFilter(f)}>
            <Text style={[styles.chipText, filter === f && styles.chipTextSelected]}>{f === "Realizada" ? "Realizadas" : f === "Adiada" ? "Adiadas" : f === "Cancelada" ? "Canceladas" : f}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {list.length
        ? list.map(p => (
          <Card key={p.id} style={styles.historyCard}>
            <View style={styles.historyIcon}><Ionicons name={p.decision === "Realizada" ? "bag-outline" : "leaf-outline"} size={20} color={p.decision === "Realizada" ? "#B56A3D" : GREEN} /></View>
            <View style={{ flex: 1 }}><Text style={styles.historyName}>{p.name}</Text><Text style={styles.muted}>{p.date} · {p.decision}</Text></View>
            <Text style={[styles.historyPrice, p.decision !== "Realizada" && { color: GREEN }]}>{money(p.price)}</Text>
          </Card>
        ))
        : <Empty title={data.purchases.length ? "Nada neste filtro" : "Seu histórico está vazio"} subtitle={data.purchases.length ? "Tente outro filtro acima." : "As compras analisadas aparecerão aqui."} />}
    </View>
  );
}
