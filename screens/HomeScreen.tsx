import React from "react";
import { Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Card, Empty, GoalCard, Header, PrimaryButton, SectionTitle } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { useData } from "../context/DataContext";
import { GREEN } from "../theme";
import { styles } from "../styles";
import type { Tab } from "../types";
import { money } from "../utils";

export function HomeScreen({ onNavigate }: { onNavigate: (t: Tab) => void }) {
  const { user } = useAuth();
  const { data, savedTotal, spentTotal } = useData();
  const firstName = user?.mode === "guest" ? "" : (user?.name ?? "").split(" ")[0];
  return (
    <View>
      <Header title={firstName ? `Olá, ${firstName}! 👋` : "Olá! 👋"} subtitle="Que bom ter você cuidando do seu dinheiro." />
      <View style={styles.hero}>
        <Text style={styles.heroLabel}>DINHEIRO PRESERVADO</Text>
        <Text style={styles.heroValue}>{money(savedTotal)}</Text>
        <Text style={styles.heroCaption}>Valor de compras adiadas ou canceladas</Text>
        <View style={styles.heroBottom}>
          <View style={styles.heroPill}><Ionicons name="trending-up" size={14} color="#D6F2DC" /><Text style={styles.heroPillText}>Suas escolhas fazem diferença</Text></View>
          <Ionicons name="leaf" size={45} color="#B8E6C5" />
        </View>
      </View>
      <View style={styles.statsRow}>
        <Card style={styles.statCard}><View style={styles.statIcon}><Ionicons name="cart-outline" size={18} color={GREEN} /></View><Text style={styles.statLabel}>Compras feitas</Text><Text style={styles.statValue}>{money(spentTotal)}</Text></Card>
        <Card style={styles.statCard}><View style={[styles.statIcon, { backgroundColor: "#FFF1E9" }]}><Ionicons name="wallet-outline" size={18} color="#B56A3D" /></View><Text style={styles.statLabel}>Decisões conscientes</Text><Text style={styles.statValue}>{data.purchases.filter(p => p.decision !== "Realizada").length}</Text></Card>
      </View>
      <SectionTitle>Suas metas</SectionTitle>
      {data.goals.length
        ? data.goals.slice(0, 2).map(g => <GoalCard key={g.id} goal={g} />)
        : <Card><Empty title="Suas metas começam aqui" subtitle="Crie um objetivo e acompanhe cada passo da sua economia." /><PrimaryButton title="Criar primeira meta" onPress={() => onNavigate("Metas")} /></Card>}
      <SectionTitle>Uma pausa antes de comprar</SectionTitle>
      <Card style={styles.tipCard}>
        <View style={styles.tipIcon}><Ionicons name="bulb-outline" size={22} color={GREEN} /></View>
        <View style={{ flex: 1 }}><Text style={styles.tipTitle}>Você realmente precisa disso agora?</Text><Text style={styles.tipText}>Esperar um pouco pode ajudar a decidir com mais tranquilidade.</Text></View>
      </Card>
      <PrimaryButton title="Analisar uma compra" onPress={() => onNavigate("Analisar")} />
    </View>
  );
}
