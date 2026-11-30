import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ActionButton, Notice, SelectField, TextField } from "../components/Controls";
import { API_URL_HELPER, DEFAULT_API_URL, useAuth } from "../lib/AuthContext";
import { colors } from "../lib/theme";

const staffRoles = [
  "Inventory Manager",
  "Procurement Officer",
  "Maintenance Officer",
  "Finance",
];

export default function AuthScreen() {
  const {
    apiUrl,
    checkingSession,
    connectionError,
    signInRequired,
    signInFormOpen,
    saveApiUrl,
    checkSession,
    continueToSignIn,
    signIn,
    register,
  } = useAuth();
  const [registering, setRegistering] = useState(false);
  const [registrationSubmitted, setRegistrationSubmitted] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState(staffRoles[0]);
  const [apiDraft, setApiDraft] = useState(apiUrl);
  const [busy, setBusy] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const isRegistering = registering && !signInRequired;

  async function handleSubmit() {
    setError("");
    setNotice("");
    if (!username.trim() || !password) {
      setError("Enter your username and password.");
      return;
    }
    if (isRegistering && password.length < 12) {
      setError("Use a password with at least 12 characters.");
      return;
    }
    if (isRegistering && password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      if (isRegistering) {
        await register(username.trim(), password, role);
        setPassword("");
        setConfirmPassword("");
        setRegistrationSubmitted(true);
      } else {
        await signIn(username.trim(), password);
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "The request could not be completed.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveAddress() {
    setError("");
    setNotice("");
    setSavingAddress(true);
    try {
      const changed = apiDraft.trim() !== apiUrl;
      await saveApiUrl(apiDraft);
      setNotice("API address saved. Testing the connection…");
      if (!changed) await checkSession();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save the API address.");
    } finally {
      setSavingAddress(false);
    }
  }

  function switchMode(nextRegistering: boolean) {
    setRegistering(nextRegistering);
    setRegistrationSubmitted(false);
    setError("");
    setNotice("");
    setPassword("");
    setConfirmPassword("");
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <View style={styles.panel}>
            <Text style={styles.eyebrow}>MEDSTOCK SECURE ACCESS</Text>
            <Text style={styles.panelTitle}>{isRegistering ? "Request an account" : "Welcome back"}</Text>

            {signInRequired && !signInFormOpen ? (
              <View style={styles.noticeGroup}>
                <Notice>{connectionError || "Your session ended. Please sign in again."}</Notice>
                <ActionButton
                  title="Sign in again"
                  variant="success"
                  onPress={continueToSignIn}
                />
              </View>
            ) : connectionError ? (
              <View style={styles.noticeGroup}>
                <Notice>{connectionError}</Notice>
                <ActionButton title="Retry connection" variant="secondary" onPress={() => void checkSession()} loading={checkingSession} />
              </View>
            ) : null}
            {error ? <Notice>{error}</Notice> : null}
            {notice ? <Notice tone="success">{notice}</Notice> : null}

            {(!registrationSubmitted || signInRequired) && (!signInRequired || signInFormOpen) ? (
              <View style={styles.form}>
                <TextField
                  label="Username"
                  value={username}
                  onChangeText={setUsername}
                  placeholder="Enter your username"
                  autoCapitalize="none"
                />
                {isRegistering ? (
                  <SelectField
                    label="Role"
                    value={role}
                    options={staffRoles.map((staffRole) => ({ label: staffRole, value: staffRole }))}
                    onChange={setRole}
                  />
                ) : null}
                <TextField
                  label="Password"
                  value={password}
                  onChangeText={setPassword}
                  placeholder={isRegistering ? "At least 12 characters" : "Enter your password"}
                  secureTextEntry
                />
                {isRegistering ? (
                  <TextField
                    label="Confirm password"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Re-enter your password"
                    secureTextEntry
                  />
                ) : null}
                <ActionButton
                  title={busy ? "Please wait…" : isRegistering ? "Submit registration" : "Sign in"}
                  variant={isRegistering ? "warning" : "success"}
                  onPress={() => void handleSubmit()}
                  loading={busy}
                />
              </View>
            ) : null}

            {!signInRequired ? (
              <Pressable
                accessibilityRole="button"
                onPress={() => switchMode(!registering)}
                style={styles.switchButton}
              >
                <Text style={[styles.switchText, isRegistering ? styles.signInLink : styles.registerLink]}>
                  {registering ? "Already have an account? Sign in" : "Need an account? Register"}
                </Text>
              </Pressable>
            ) : null}

            {!signInRequired ? (
              <View style={styles.serverSettings}>
                <Text style={styles.serverTitle}>Server address</Text>
                <TextField
                  label="PHP API URL"
                  value={apiDraft}
                  onChangeText={setApiDraft}
                  placeholder={DEFAULT_API_URL}
                  keyboardType="url"
                  helper={API_URL_HELPER}
                />
                <ActionButton
                  title="Save and test address"
                  variant="save"
                  onPress={() => void handleSaveAddress()}
                  loading={savingAddress}
                />
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  scrollContent: { flexGrow: 1, justifyContent: "center" },
  container: { width: "100%", maxWidth: 620, alignSelf: "center", padding: 22 },
  panel: { padding: 21, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface, gap: 12 },
  eyebrow: { marginBottom: -4, color: colors.eyebrow, fontSize: 10, fontWeight: "800", letterSpacing: 1.6 },
  panelTitle: { color: colors.navy, fontSize: 25, fontWeight: "800" },
  panelDescription: { marginBottom: 4, color: colors.muted, fontSize: 12, lineHeight: 18 },
  form: { gap: 2 },
  noticeGroup: { gap: 9 },
  switchButton: { alignItems: "center", paddingVertical: 8 },
  switchText: { color: colors.tealDark, fontSize: 13, fontWeight: "700" },
  signInLink: { color: colors.success },
  registerLink: { color: colors.orange },
  serverSettings: { paddingTop: 16, marginTop: 6, borderTopWidth: 1, borderTopColor: colors.border, gap: 9 },
  serverTitle: { marginBottom: 2, color: colors.navy, fontSize: 13, fontWeight: "800" },
  expiryNote: { marginTop: 2, color: colors.muted, fontSize: 10, lineHeight: 15, textAlign: "center" },
});
