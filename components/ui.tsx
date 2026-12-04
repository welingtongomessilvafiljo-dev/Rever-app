import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator, Animated, Pressable, StyleProp, Text, TextInput, TextInputProps, TouchableOpacity, View, ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { GREEN, MUTED } from "../theme";
import { styles } from "../styles";
import type { Goal } from "../types";
import { money } from "../utils";

/** Botão que "afunda" levemente ao tocar. */
export function PressableScale({ children, onPress, style, disabled }: {
  children: React.ReactNode; onPress?: () => void; style?: StyleProp<ViewStyle>; disabled?: boolean;
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(scale, { toValue: v, useNativeDriver: true, speed: 40, bounciness: 0 }).start();
  return (
    <Pressable onPress={onPress} disabled={disabled} onPressIn={() => to(0.97)} onPressOut={() => to(1)}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

/** Aparece suavemente (usado na troca de abas). */
export function FadeIn({ children }: { children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(v, { toValue: 1, duration: 260, useNativeDriver: true }).start(); }, [v]);
  return (
    <Animated.View style={{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
      {children}
    </Animated.View>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children, right }: { children: string; right?: string }) {
  return <View style={styles.sectionTitle}><Text style={styles.sectionHeading}>{children}</Text>{right ? <Text style={styles.link}>{right}</Text> : null}</View>;
}

export function PrimaryButton({ title, onPress, disabled, loading }: { title: string; onPress: () => void; disabled?: boolean; loading?: boolean }) {
  const off = disabled || loading;
  return (
    <PressableScale onPress={onPress} disabled={off} style={[styles.primaryButton, off && { opacity: 0.55 }]}>
      {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>{title}</Text>}
    </PressableScale>
  );
}

export function SecondaryButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return (
    <PressableScale onPress={onPress} disabled={disabled} style={[styles.secondaryButton, disabled && { opacity: 0.55 }]}>
      <Text style={styles.secondaryText}>{title}</Text>
    </PressableScale>
  );
}

type FieldProps = TextInputProps & { label: string; password?: boolean };

export function Field({ label, password, ...rest }: FieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View>
        <TextInput
          placeholderTextColor="#A0AAA3"
          style={[styles.input, password && { paddingRight: 44 }]}
          secureTextEntry={password && !visible}
          {...rest}
        />
        {password && (
          <TouchableOpacity
            onPress={() => setVisible(v => !v)}
            accessibilityLabel={visible ? "Ocultar senha" : "Mostrar senha"}
            style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 44, alignItems: "center", justifyContent: "center" }}
          >
            <Ionicons name={visible ? "eye-off-outline" : "eye-outline"} size={19} color={MUTED} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

export function Empty({ title, subtitle }: { title: string; subtitle: string }) {
  return <View style={styles.empty}><Ionicons name="leaf-outline" size={30} color={GREEN} /><Text style={styles.emptyTitle}>{title}</Text><Text style={styles.emptyText}>{subtitle}</Text></View>;
}

export function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <View style={{ flex: 1, paddingRight: 12 }}>
        <Text style={styles.headerTitle}>{title}</Text>
        {subtitle ? <Text style={styles.headerSubtitle}>{subtitle}</Text> : null}
      </View>
      <View style={styles.logoMark}><Ionicons name="wallet-outline" size={21} color={GREEN} /></View>
    </View>
  );
}

export function GoalCard({ goal, onAdd, onDelete }: { goal: Goal; onAdd?: () => void; onDelete?: () => void }) {
  const progress = Math.min(100, Math.round((goal.saved / goal.target) * 100));
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(anim, { toValue: progress, duration: 650, useNativeDriver: false }).start(); }, [progress, anim]);
  return (
    <Card style={styles.goalCard}>
      <View style={styles.goalTop}>
        <View style={styles.goalIcon}><Ionicons name="flag-outline" size={19} color={GREEN} /></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.goalName}>{goal.name}</Text>
          <Text style={styles.muted}>{money(goal.saved)} de {money(goal.target)}</Text>
        </View>
        {onDelete && <TouchableOpacity onPress={onDelete} hitSlop={10} accessibilityLabel="Excluir meta"><Ionicons name="trash-outline" size={18} color={MUTED} /></TouchableOpacity>}
      </View>
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, { width: anim.interpolate({ inputRange: [0, 100], outputRange: ["0%", "100%"] }) }]} />
      </View>
      <View style={styles.goalBottom}>
        <Text style={styles.progressText}>{progress >= 100 ? "Meta concluída! 🎉" : `${progress}% concluído`}</Text>
        {onAdd && progress < 100 && <TouchableOpacity onPress={onAdd} hitSlop={10}><Text style={styles.link}>Adicionar valor</Text></TouchableOpacity>}
      </View>
    </Card>
  );
}
