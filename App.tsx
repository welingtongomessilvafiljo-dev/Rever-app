import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, RefreshControl, ScrollView, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { ToastProvider } from "./src/components/Toast";
import { TabBar } from "./src/components/TabBar";
import { FadeIn } from "./src/components/ui";
import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { DataProvider, useData } from "./src/context/DataContext";
import { AnalyzeScreen } from "./src/screens/AnalyzeScreen";
import { GoalsScreen } from "./src/screens/GoalsScreen";
import { HistoryScreen } from "./src/screens/HistoryScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { LoginScreen } from "./src/screens/LoginScreen";
import { MoreScreen } from "./src/screens/MoreScreen";
import { GREEN } from "./src/theme";
import { styles } from "./src/styles";
import type { Tab } from "./src/types";

function MainApp() {
  const [tab, setTab] = useState<Tab>("Início");
  const { loading, refreshing, refresh } = useData();
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => { scrollRef.current?.scrollTo({ y: 0, animated: false }); }, [tab]);

  if (loading) return <View style={styles.center}><ActivityIndicator size="large" color={GREEN} /></View>;

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.app}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={GREEN} colors={[GREEN]} />}
        >
          <FadeIn key={tab}>
            {tab === "Início" && <HomeScreen onNavigate={setTab} />}
            {tab === "Analisar" && <AnalyzeScreen />}
            {tab === "Metas" && <GoalsScreen />}
            {tab === "Histórico" && <HistoryScreen />}
            {tab === "Mais" && <MoreScreen onNavigate={setTab} />}
          </FadeIn>
        </ScrollView>
        <TabBar active={tab} onChange={setTab} />
      </View>
    </SafeAreaView>
  );
}

function Root() {
  const { user, initializing } = useAuth();
  if (initializing) return <View style={styles.center}><ActivityIndicator size="large" color={GREEN} /></View>;
  if (!user) return <LoginScreen />;
  // key = id do usuário: ao trocar de conta, os dados recarregam do zero
  return <DataProvider key={user.id} user={user}><MainApp /></DataProvider>;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <ToastProvider>
        <AuthProvider>
          <Root />
        </AuthProvider>
      </ToastProvider>
    </SafeAreaProvider>
  );
}
