import React from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GREEN } from "../theme";
import { styles } from "../styles";
import type { Tab } from "../types";

const TABS: { name: Tab; icon: keyof typeof Ionicons.glyphMap }[] = [
  { name: "Início", icon: "grid-outline" },
  { name: "Analisar", icon: "search-outline" },
  { name: "Metas", icon: "flag-outline" },
  { name: "Histórico", icon: "time-outline" },
  { name: "Mais", icon: "ellipsis-horizontal-circle-outline" },
];

export function TabBar({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  // insets.bottom = altura da barra de navegação/gestos do celular. É isso que evitava o rodapé ficar escondido.
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, 9) }]}>
      {TABS.map(t => {
        const on = active === t.name;
        return (
          <TouchableOpacity
            key={t.name}
            onPress={() => onChange(t.name)}
            style={styles.tabItem}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
          >
            <Ionicons name={on ? (t.icon.replace("-outline", "") as keyof typeof Ionicons.glyphMap) : t.icon} size={21} color={on ? GREEN : "#9AA59D"} />
            <Text style={[styles.tabLabel, on && styles.tabLabelActive]}>{t.name}</Text>
            {on && <View style={styles.activeDot} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
