import React, { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { ALLOW_GUEST, isBackendConfigured } from "../config";
import { useAuth } from "../context/AuthContext";
import { Field, PrimaryButton, SecondaryButton } from "../components/ui";
import { BG, DARK, GREEN, MINT, MUTED } from "../theme";
import { styles as shared } from "../styles";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginScreen() {
  const { signIn, signUp, signInAsGuest } = useAuth();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const isSignup = mode === "signup";

  async function submit() {
    setError("");
    if (isSignup && name.trim().length < 2) return setError("Informe seu nome.");
    if (!EMAIL_RE.test(email.trim())) return setError("Informe um e-mail válido.");
    if (password.length < 6) return setError("A senha precisa ter pelo menos 6 caracteres.");
    setBusy(true);
    try {
      if (isSignup) {
        const { needsEmailConfirmation } = await signUp(name, email, password);
        if (needsEmailConfirmation) {
          setMode("login");
          setPassword("");
          Alert.alert("Confirme seu e-mail", "Enviamos um link de confirmação. Depois de confirmar, é só entrar.");
        }
      } else {
        await signIn(email, password);
      }
    } catch (e: any) {
      setError(e?.message ?? "Não foi possível continuar. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function guest() {
    setBusy(true);
    try { await signInAsGuest(); } finally { setBusy(false); }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={local.scroll} keyboardShouldPersistTaps="handled">
          <View style={local.logo}><Ionicons name="leaf" size={34} color={GREEN} /></View>
          <Text style={local.title}>Rever</Text>
          <Text style={local.subtitle}>Pense antes de comprar. Cuide das suas metas.</Text>

          {!isBackendConfigured && (
            <View style={local.notice}>
              <Ionicons name="information-circle-outline" size={18} color={GREEN} />
              <Text style={local.noticeText}>Modo local: as contas ficam só neste aparelho. Para usar um banco de dados, configure o Supabase (veja o SETUP.md).</Text>
            </View>
          )}

          <View style={shared.card}>
            <Text style={shared.cardTitle}>{isSignup ? "Criar conta" : "Entrar"}</Text>
            {isSignup && <Field label="Nome" value={name} onChangeText={setName} placeholder="Como podemos te chamar?" autoCapitalize="words" returnKeyType="next" />}
            <Field label="E-mail" value={email} onChangeText={setEmail} placeholder="voce@email.com" keyboardType="email-address" autoCapitalize="none" autoCorrect={false} returnKeyType="next" />
            <Field label="Senha" value={password} onChangeText={setPassword} placeholder="Mínimo 6 caracteres" password autoCapitalize="none" returnKeyType="done" onSubmitEditing={submit} />
            {!!error && <Text style={local.error}>{error}</Text>}
            <PrimaryButton title={isSignup ? "Criar conta" : "Entrar"} onPress={submit} loading={busy} />
            <TouchableOpacity style={shared.textButton} onPress={() => { setMode(isSignup ? "login" : "signup"); setError(""); }} disabled={busy}>
              <Text style={{ color: GREEN, fontSize: 13, fontWeight: "700" }}>{isSignup ? "Já tenho conta · Entrar" : "Não tenho conta · Criar agora"}</Text>
            </TouchableOpacity>
          </View>

          {ALLOW_GUEST && (
            <View style={{ marginTop: 6 }}>
              <View style={local.dividerRow}><View style={local.line} /><Text style={shared.muted}>ou</Text><View style={local.line} /></View>
              <SecondaryButton title="Entrar sem login" onPress={guest} disabled={busy} />
              <Text style={local.guestHint}>Seus dados ficam salvos só neste aparelho.</Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const local = StyleSheet.create({
  scroll: { flexGrow: 1, justifyContent: "center", padding: 22 },
  logo: { width: 64, height: 64, borderRadius: 22, backgroundColor: MINT, alignItems: "center", justifyContent: "center", alignSelf: "center" },
  title: { color: DARK, fontSize: 32, fontWeight: "800", textAlign: "center", marginTop: 14, letterSpacing: -0.8 },
  subtitle: { color: MUTED, fontSize: 13, textAlign: "center", marginTop: 6, marginBottom: 22 },
  notice: { flexDirection: "row", gap: 9, alignItems: "center", backgroundColor: "#F0F7F0", borderRadius: 14, padding: 12, marginBottom: 14 },
  noticeText: { flex: 1, color: "#637168", fontSize: 11, lineHeight: 17 },
  error: { color: "#C65D58", fontSize: 12, fontWeight: "600", marginBottom: 6 },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 12, marginVertical: 14 },
  line: { flex: 1, height: 1, backgroundColor: "#E5EAE5" },
  guestHint: { color: MUTED, fontSize: 11, textAlign: "center", marginTop: 10 },
});
