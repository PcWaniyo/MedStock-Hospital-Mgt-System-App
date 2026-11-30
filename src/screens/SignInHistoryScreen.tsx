import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ActionButton, Notice, ScreenTitle } from "../components/Controls";
import type { ApiRequest } from "../lib/api";
import { colors } from "../lib/theme";
import { getText, rowsFromResponse, type DataRow } from "../lib/types";

type Props = {
  request: ApiRequest;
};

type SignInSession = DataRow & {
  SessionHash: string;
  Username: string;
  LoginAt?: string;
  LastActivityAt?: string;
  LogoutAt?: string | null;
  LogoutReason?: string | null;
  DurationSeconds?: number;
  IpAddress?: string | null;
  IsCurrent?: boolean;
};

function formatDuration(value: unknown): string {
  const seconds = Math.max(0, Number(value) || 0);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;
  if (hours) return `${hours}h ${minutes}m`;
  if (minutes) return `${minutes}m ${remaining}s`;
  return `${remaining}s`;
}

function formatDate(value: unknown): string {
  if (!value) return "—";
  const parsed = new Date(`${String(value).replace(" ", "T")}Z`);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleString();
}

function formatAuditDetails(event: DataRow): string {
  const rawDetails = getText(event.Details);
  if (!rawDetails) return "—";
  const eventType = getText(event.EventType);
  if (eventType !== "registration_approved" && eventType !== "registration_rejected") {
    return rawDetails;
  }
  try {
    const details = JSON.parse(rawDetails) as { Username?: string; Role?: string };
    const username = details.Username || `user #${getText(event.RecordID)}`;
    return eventType === "registration_approved"
      ? `Approved ${username} as ${details.Role || "Staff"}`
      : `Rejected registration for ${username}`;
  } catch {
    return rawDetails;
  }
}

function isSessionBoundaryEvent(event: DataRow): boolean {
  return getText(event.ResourceName) === "sessions" &&
    ["login_success", "login", "session_logout", "session_idle_logout"].includes(getText(event.EventType));
}

export default function SignInHistoryScreen({ request }: Props) {
  const [sessions, setSessions] = useState<SignInSession[]>([]);
  const [events, setEvents] = useState<DataRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadSignInData = useCallback(async () => {
    setLoading(true);
    try {
      const [sessionResponse, eventResponse] = await Promise.all([
        request({ endpoint: "auth", action: "sessions" }),
        request({ endpoint: "auth", action: "audit" }),
      ]);
      setSessions(rowsFromResponse<SignInSession>(sessionResponse));
      setEvents(rowsFromResponse<DataRow>(eventResponse));
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load sign-in history.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    const timer = setTimeout(() => void loadSignInData(), 0);
    return () => clearTimeout(timer);
  }, [loadSignInData]);

  async function revokeSession(session: SignInSession) {
    setError("");
    setMessage("");
    try {
      const response = await request<{ message?: string }>(
        { endpoint: "auth", action: "revoke" },
        { method: "POST", body: { SessionHash: session.SessionHash } },
      );
      setMessage(response?.message || `Session for ${session.Username} revoked.`);
      await loadSignInData();
    } catch (revokeError) {
      setError(revokeError instanceof Error ? revokeError.message : "Unable to revoke session.");
    }
  }

  function confirmRevoke(session: SignInSession) {
    Alert.alert("Revoke session?", `Sign out ${session.Username}'s active session?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Revoke", style: "destructive", onPress: () => void revokeSession(session) },
    ]);
  }

  function confirmClearHistory() {
    Alert.alert(
      "Clear sign-in history?",
      "Clear all sign-in and action history across the whole system?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            setError("");
            setMessage("");
            try {
              await request(
                { endpoint: "auth", action: "clear-history" },
                { method: "POST" },
              );
              setSessions([]);
              setEvents([]);
              setMessage("Sign-in history cleared.");
            } catch (clearError) {
              setError(clearError instanceof Error ? clearError.message : "Unable to clear sign-in history.");
            }
          },
        },
      ],
    );
  }

  const eventsBySession = new Map<string, DataRow[]>();
  const unlinkedEvents: DataRow[] = [];
  events.forEach((event) => {
    const sessionHash = getText(event.SessionHash);
    if (sessionHash) {
      const sessionEvents = eventsBySession.get(sessionHash) || [];
      sessionEvents.push(event);
      eventsBySession.set(sessionHash, sessionEvents);
    } else {
      unlinkedEvents.push(event);
    }
  });

  return (
    <View>
      <ScreenTitle
        title="Sign-ins"
        eyebrow="ADMINISTRATOR CONTROLS"
      />
      {error ? <Notice>{error}</Notice> : null}
      {message ? <Notice tone="success">{message}</Notice> : null}
      <View style={styles.toolbar}>
        <ActionButton title={loading ? "Refreshing…" : "Refresh"} variant="secondary" onPress={() => void loadSignInData()} loading={loading} />
        <ActionButton title="Clear history" variant="danger" onPress={confirmClearHistory} />
      </View>

      <Text style={styles.groupTitle}>Complete sign-in history ({sessions.length})</Text>
      {loading && sessions.length === 0 ? (
        <ActivityIndicator color={colors.teal} style={styles.loading} />
      ) : sessions.length === 0 ? (
        <View style={styles.emptyCard}><Text style={styles.detailText}>No sign-in history yet.</Text></View>
      ) : sessions.map((session) => {
        const actions = (eventsBySession.get(session.SessionHash) || [])
          .filter((event) => !isSessionBoundaryEvent(event));
        return (
          <View key={session.SessionHash} style={styles.card}>
            <View style={styles.cardHeading}>
              <Text style={styles.cardTitle}>{session.Username}{session.IsCurrent ? " (you)" : ""}</Text>
              <Text style={[styles.badge, !session.LogoutAt && styles.activeBadge]}>
                {session.LogoutAt ? getText(session.LogoutReason, "Closed") : "Active"}
              </Text>
            </View>
            <Detail label="Signed in" value={formatDate(session.LoginAt)} />
            <Detail label="Duration" value={formatDuration(session.DurationSeconds)} />
            <Detail label="Last activity" value={formatDate(session.LastActivityAt)} />
            <Detail label="Signed out" value={formatDate(session.LogoutAt)} />
            <Detail label="IP address" value={getText(session.IpAddress, "—")} />
            <Text style={styles.actionsTitle}>Actions during this sign-in ({actions.length})</Text>
            {actions.length ? actions.map((event) => (
              <View key={String(event.AuditID)} style={styles.actionEvent}>
                <Text style={styles.actionTitle}>
                  {getText(event.EventType, "Event")} - {formatDate(event.OccurredAt)}
                </Text>
                <Text style={styles.actionDetails}>
                  {getText(event.ResourceName, "System")}
                  {event.RecordID ? `, record ${getText(event.RecordID)}` : ""}
                  {event.Details ? `: ${formatAuditDetails(event)}` : ""}
                </Text>
                <Text style={styles.actionActor}>By {getText(event.ActorUsername, "Unknown")}</Text>
              </View>
            )) : (
              <Text style={styles.detailText}>No actions recorded during this sign-in.</Text>
            )}
            {!session.LogoutAt && !session.IsCurrent ? (
              <Pressable accessibilityRole="button" onPress={() => confirmRevoke(session)} style={styles.revokeButton}>
                <Text style={styles.revokeText}>Revoke session</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}

      {unlinkedEvents.length > 0 ? (
        <>
          <Text style={styles.groupTitle}>Events not linked to a sign-in ({unlinkedEvents.length})</Text>
          {unlinkedEvents.map((event) => (
            <View key={String(event.AuditID)} style={styles.card}>
              <Text style={styles.actionTitle}>
                {getText(event.EventType, "Event")} - {formatDate(event.OccurredAt)}
              </Text>
              <Text style={styles.actionDetails}>
                {getText(event.ResourceName, "System")}
                {event.RecordID ? `, record ${getText(event.RecordID)}` : ""}
                {event.Details ? `: ${formatAuditDetails(event)}` : ""}
              </Text>
              <Text style={styles.actionActor}>By {getText(event.ActorUsername, "Unknown")}</Text>
            </View>
          ))}
        </>
      ) : null}
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailText}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  callout: { padding: 12, marginBottom: 14, borderRadius: 9, backgroundColor: colors.paleBlue },
  calloutText: { color: colors.blue, fontSize: 11, lineHeight: 17 },
  toolbar: { flexDirection: "row", gap: 8, marginBottom: 4 },
  groupTitle: { marginTop: 19, marginBottom: 9, color: colors.navy, fontSize: 16, fontWeight: "800" },
  unlinkedDescription: { marginBottom: 10, color: colors.muted, fontSize: 11, lineHeight: 16 },
  loading: { marginVertical: 24 },
  emptyCard: { padding: 18, borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: colors.surface },
  card: { padding: 14, marginBottom: 9, borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: colors.surface },
  cardHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 8 },
  cardTitle: { flex: 1, color: colors.navy, fontSize: 16, fontWeight: "800" },
  badge: { paddingHorizontal: 7, paddingVertical: 4, overflow: "hidden", borderRadius: 6, color: colors.statusText, backgroundColor: colors.statusBackground, fontSize: 9, fontWeight: "700" },
  activeBadge: { color: colors.success, backgroundColor: colors.paleSuccess },
  detailRow: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 5 },
  detailLabel: { flex: 0.8, color: colors.muted, fontSize: 10 },
  detailText: { flex: 1.2, color: colors.ink, fontSize: 10 },
  actionsTitle: { marginTop: 11, marginBottom: 4, color: colors.navy, fontSize: 11, fontWeight: "800" },
  actionEvent: { paddingVertical: 7, borderTopWidth: 1, borderTopColor: colors.border },
  actionTitle: { color: colors.ink, fontSize: 10, fontWeight: "700" },
  actionDetails: { marginTop: 4, color: colors.ink, fontSize: 10, lineHeight: 15 },
  actionActor: { marginTop: 3, color: colors.muted, fontSize: 9 },
  revokeButton: { alignSelf: "flex-end", paddingVertical: 7, paddingHorizontal: 2, marginTop: 6 },
  revokeText: { color: colors.danger, fontSize: 11, fontWeight: "700" },
});
