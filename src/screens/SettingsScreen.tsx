import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ActionButton, Notice, ScreenTitle, TextField } from "../components/Controls";
import { API_URL_HELPER, DEFAULT_API_URL, useAuth } from "../lib/AuthContext";
import { colors } from "../lib/theme";
import type { MedStockUser } from "../lib/types";

type Props = {
  user: MedStockUser;
};

export default function SettingsScreen({ user }: Props) {
  const { apiUrl, checkingSession, connectionError, saveApiUrl, checkSession } = useAuth();
  const [apiDraft, setApiDraft] = useState(apiUrl);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function saveAddress() {
    setError("");
    setMessage("");
    setSaving(true);
    try {
      const changed = apiDraft.trim() !== apiUrl;
      await saveApiUrl(apiDraft);
      setApiDraft(apiDraft.trim());
      setMessage(changed
        ? "API address saved. The connection is being checked."
        : "API address saved.");
      if (!changed) await checkSession();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save the API address.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <View>
      <ScreenTitle
        title="Settings"
        subtitle="Manage your account details and server connection."
      />

      {error ? <Notice>{error}</Notice> : null}
      {connectionError ? <Notice>{connectionError}</Notice> : null}
      {message ? <Notice tone="success">{message}</Notice> : null}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account</Text>
        <View style={styles.accountRow}>
          <Text style={styles.label}>Username</Text>
          <Text style={styles.value}>{user.Username}</Text>
        </View>
        <View style={styles.accountRow}>
          <Text style={styles.label}>Role</Text>
          <Text style={styles.value}>{user.Role}</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Server connection</Text>
        <TextField
          label="PHP API URL"
          value={apiDraft}
          onChangeText={setApiDraft}
          placeholder={DEFAULT_API_URL}
          keyboardType="url"
          helper={API_URL_HELPER}
        />
        <ActionButton
          title={saving ? "Saving…" : "Save and test address"}
          variant="save"
          onPress={() => void saveAddress()}
          loading={saving}
        />
        <View style={styles.testButton}>
          <ActionButton
            title={checkingSession ? "Testing connection…" : "Test current connection"}
            variant="secondary"
            onPress={() => void checkSession()}
            loading={checkingSession}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: colors.surface,
  },
  cardTitle: { marginBottom: 12, color: colors.navy, fontSize: 16, fontWeight: "800" },
  accountRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  label: { color: colors.muted, fontSize: 12 },
  value: { flexShrink: 1, color: colors.ink, fontSize: 12, fontWeight: "700", textAlign: "right" },
  testButton: { marginTop: 9 },
});
