import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { ActionButton, Notice, ScreenTitle, SelectField, TextField } from "../components/Controls";
import type { ApiRoute } from "../lib/api";
import { colors } from "../lib/theme";
import {
  getText,
  rowsFromResponse,
  type DataRow,
  type MedStockUser,
  type PermissionMap,
} from "../lib/types";

const staffRoles = ["Inventory Manager", "Procurement Officer", "Maintenance Officer", "Finance"];
const permissionModules = [
  "Items",
  "Inventory",
  "Transactions",
  "Orders",
  "Order Items",
  "Suppliers",
  "Equipment",
  "Maintenance",
  "Access Control",
];
const permissionFields = [
  ["CanView", "View"],
  ["CanCreate", "Create"],
  ["CanEdit", "Edit"],
  ["CanDelete", "Delete"],
] as const;
const allowedRoles = ["Staff", ...staffRoles];

type Props = {
  currentUser: MedStockUser;
  request: <T = unknown>(route: ApiRoute, options?: { method?: "GET" | "POST" | "PUT" | "DELETE"; body?: unknown }) => Promise<T>;
};

type Registration = DataRow & {
  UserID: number;
  Username: string;
  RequestedRole?: string;
  RegisteredAt?: string;
};

type UserRow = DataRow & {
  UserID: number;
  Username: string;
  Role: string;
  Permissions?: PermissionMap;
};

function blankPermissions(): PermissionMap {
  return Object.fromEntries(permissionModules.map((name) => [
    name,
    Object.fromEntries(permissionFields.map(([key]) => [key, false])),
  ]));
}

export default function UserAdminScreen({ currentUser, request }: Props) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [username, setUsername] = useState("");
  const [role, setRole] = useState("Admin");
  const [password, setPassword] = useState("");
  const [permissions, setPermissions] = useState<PermissionMap>(blankPermissions);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const [userResponse, registrationResponse] = await Promise.all([
        request({ endpoint: "management", resource: "users" }),
        request({ endpoint: "auth", action: "registrations" }),
      ]);
      setUsers(rowsFromResponse<UserRow>(userResponse));
      setRegistrations(rowsFromResponse<Registration>(registrationResponse));
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load user accounts.");
    } finally {
      setLoading(false);
    }
  }, [request]);

  useEffect(() => {
    const timer = setTimeout(() => void loadUsers(), 0);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const adminCount = useMemo(() => users.filter((user) => user.Role === "Admin").length, [users]);

  function startCreateAdmin() {
    setEditingId(null);
    setUsername("");
    setRole("Admin");
    setPassword("");
    setPermissions(blankPermissions());
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function startEdit(user: UserRow) {
    setEditingId(user.UserID);
    setUsername(user.Username);
    setRole(user.Role);
    setPassword("");
    setPermissions({ ...blankPermissions(), ...(user.Permissions || {}) });
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function changePermission(moduleName: string, field: keyof NonNullable<PermissionMap[string]>, checked: boolean) {
    setPermissions((previous) => {
      const current = previous[moduleName] || {};
      const next = { ...current, [field]: checked };
      if (field !== "CanView" && checked) next.CanView = true;
      if (field === "CanView" && !checked) {
        next.CanCreate = false;
        next.CanEdit = false;
        next.CanDelete = false;
      }
      return { ...previous, [moduleName]: next };
    });
  }

  async function saveUser() {
    if (!username.trim()) {
      setError("Enter a username.");
      return;
    }
    if (!editingId && password.length < 12) {
      setError("New administrator passwords must contain at least 12 characters.");
      return;
    }
    if (password && password.length < 12) {
      setError("Passwords must contain at least 12 characters.");
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const body = {
        Username: username.trim(),
        Role: role,
        Password: password,
        Permissions: role === "Staff" ? permissions : {},
      };
      const response = await request<{ message?: string }>(
        { endpoint: "management", resource: "users", id: editingId ?? undefined },
        { method: editingId === null ? "POST" : "PUT", body },
      );
      setShowForm(false);
      setMessage(response?.message || (editingId === null ? "Administrator created." : "User updated."));
      await loadUsers();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save the user.");
    } finally {
      setSaving(false);
    }
  }

  async function decideRegistration(registration: Registration, decision: "approve" | "reject") {
    if (decision === "reject") {
      Alert.alert(
        "Reject registration?",
        `Reject ${registration.Username}'s request and remove the pending account?`,
        [
          { text: "Cancel", style: "cancel" },
          { text: "Reject", style: "destructive", onPress: () => void submitDecision(registration, decision) },
        ],
      );
      return;
    }
    await submitDecision(registration, decision);
  }

  async function submitDecision(registration: Registration, decision: "approve" | "reject") {
    setProcessingId(registration.UserID);
    setError("");
    setMessage("");
    try {
      const response = await request<{ message?: string }>(
        { endpoint: "auth", action: `${decision}-registration` },
        { method: "POST", body: { UserID: registration.UserID } },
      );
      setMessage(response?.message || `Registration ${decision}d.`);
      await loadUsers();
    } catch (decisionError) {
      setError(decisionError instanceof Error ? decisionError.message : "Unable to update registration.");
    } finally {
      setProcessingId(null);
    }
  }

  function confirmDelete(user: UserRow) {
    if (user.UserID === currentUser.UserID) {
      setError("You cannot delete the account you are currently using.");
      return;
    }
    Alert.alert("Delete user?", `Delete ${user.Username}'s account?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => void deleteUser(user),
      },
    ]);
  }

  async function deleteUser(user: UserRow) {
    setError("");
    setMessage("");
    try {
      const response = await request<{ message?: string }>(
        { endpoint: "management", resource: "users", id: user.UserID },
        { method: "DELETE" },
      );
      setMessage(response?.message || "User deleted.");
      await loadUsers();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete user.");
    }
  }

  return (
    <View>
      <ScreenTitle
        title="Users and registrations"
        eyebrow="ADMINISTRATOR CONTROLS"
      />
      {error ? <Notice>{error}</Notice> : null}
      {message ? <Notice tone="success">{message}</Notice> : null}

      <View style={styles.toolbar}>
        {adminCount < 2 ? (
          <ActionButton title="Add New" variant="ocean" onPress={startCreateAdmin} />
        ) : <View style={styles.spacer} />}
        <ActionButton title={loading ? "Refreshing…" : "Refresh"} variant="secondary" onPress={() => void loadUsers()} loading={loading} />
      </View>

      {showForm ? (
        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>{editingId ? "Edit user" : "Add administrator"}</Text>
          <TextField label="Username *" value={username} onChangeText={setUsername} />
          {editingId ? (
            <SelectField
              label="Role"
              value={role}
              options={[
                ...allowedRoles.map((value) => ({ label: value, value })),
                ...(adminCount < 2 || role === "Admin" ? [{ label: "Administrator", value: "Admin" }] : []),
              ]}
              onChange={(value) => {
                if (value !== role) setPermissions(blankPermissions());
                setRole(value);
              }}
            />
          ) : (
            <View style={styles.roleSummary}>
              <Text style={styles.mutedLabel}>Role</Text>
              <Text style={styles.roleText}>Administrator</Text>
            </View>
          )}
          <TextField
            label={editingId ? "New password (optional)" : "Password *"}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          {editingId && role === "Staff" ? (
            <View style={styles.permissionsBox}>
              <Text style={styles.sectionTitle}>Module permissions</Text>
              {permissionModules.map((moduleName) => (
                <View key={moduleName} style={styles.permissionRow}>
                  <Text style={styles.permissionModule}>{moduleName}</Text>
                  <View style={styles.permissionActions}>
                    {permissionFields.map(([key, label]) => {
                      const enabled = Boolean(permissions[moduleName]?.[key]);
                      return (
                        <Pressable
                          accessibilityRole="checkbox"
                          accessibilityState={{ checked: enabled }}
                          accessibilityLabel={`${label} ${moduleName}`}
                          key={key}
                          onPress={() => changePermission(moduleName, key, !enabled)}
                          style={[styles.permissionToggle, enabled && styles.permissionToggleActive]}
                        >
                          <Text style={[styles.permissionToggleText, enabled && styles.permissionToggleTextActive]}>
                            {label.slice(0, 1)}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.formActions}>
            <View style={styles.actionFlex}>
              <ActionButton
                title={saving ? "Saving…" : editingId ? "Save changes" : "Create administrator"}
                variant="save"
                onPress={() => void saveUser()}
                loading={saving}
              />
            </View>
            <View style={styles.actionFlex}>
              <ActionButton title="Cancel" variant="secondary" onPress={() => setShowForm(false)} />
            </View>
          </View>
        </View>
      ) : null}

      <View style={styles.groupHeading}>
        <Text style={styles.groupTitle}>Pending staff registrations</Text>
        <Text style={styles.groupCount}>
          {registrations.length} {registrations.length === 1 ? "request" : "requests"} awaiting review
        </Text>
      </View>
      {loading && users.length === 0 && registrations.length === 0 ? (
        <ActivityIndicator color={colors.teal} style={styles.loading} />
      ) : registrations.length === 0 ? (
        <View style={styles.emptyCard}><Text style={styles.emptyText}>No registration requests are waiting.</Text></View>
      ) : registrations.map((registration) => (
        <View key={registration.UserID} style={styles.userCard}>
          <Text style={styles.userName}>{registration.Username}</Text>
          <Text style={styles.userDetail}>Requested role: {registration.RequestedRole || "Staff"}</Text>
          <Text style={styles.userDetail}>Submitted: {getText(registration.RegisteredAt, "—")}</Text>
          <View style={styles.rowActions}>
            <View style={styles.actionFlex}>
              <ActionButton
                title="Approve"
                onPress={() => void decideRegistration(registration, "approve")}
                loading={processingId === registration.UserID}
                disabled={processingId !== null && processingId !== registration.UserID}
              />
            </View>
            <View style={styles.actionFlex}>
              <ActionButton
                title="Reject"
                variant="danger"
                onPress={() => void decideRegistration(registration, "reject")}
                disabled={processingId !== null}
              />
            </View>
          </View>
        </View>
      ))}

      <View style={styles.groupHeading}>
        <Text style={styles.groupTitle}>Registered users</Text>
        <Text style={styles.groupCount}>
          {users.length} {users.length === 1 ? "account" : "accounts"}
        </Text>
      </View>
      {users.length === 0 ? (
        <View style={styles.emptyCard}><Text style={styles.emptyText}>No user accounts found.</Text></View>
      ) : users.map((user) => {
        const granted = Object.entries(user.Permissions || {})
          .filter(([, rights]) => rights.CanView)
          .map(([moduleName]) => moduleName);
        return (
          <View key={user.UserID} style={styles.userCard}>
            <View style={styles.userHeading}>
              <Text style={styles.userName}>{user.Username}</Text>
              <Text style={styles.roleBadge}>{user.Role}</Text>
            </View>
            <Text style={styles.userDetail}>
              {user.Role === "Admin" ? "All modules" : granted.join(", ") || "No modules"}
            </Text>
            <View style={styles.rowActions}>
              <Pressable accessibilityRole="button" onPress={() => startEdit(user)} style={[styles.actionButton, styles.editButton]}>
                <Text style={styles.editText}>Edit</Text>
              </Pressable>
              {user.UserID !== currentUser.UserID ? (
                <Pressable accessibilityRole="button" onPress={() => confirmDelete(user)} style={[styles.actionButton, styles.deleteButton]}>
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  adminNotice: { padding: 12, marginBottom: 13, borderRadius: 9, backgroundColor: colors.paleBlue },
  adminNoticeText: { color: colors.blue, fontSize: 12, lineHeight: 18 },
  toolbar: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 17 },
  spacer: { flex: 1 },
  formCard: { padding: 16, marginBottom: 18, borderWidth: 1, borderColor: colors.border, borderRadius: 13, backgroundColor: colors.surface },
  sectionTitle: { marginBottom: 12, color: colors.navy, fontSize: 16, fontWeight: "800" },
  roleSummary: { paddingVertical: 9, marginBottom: 12 },
  mutedLabel: { color: colors.muted, fontSize: 11 },
  roleText: { marginTop: 4, color: colors.ink, fontSize: 14, fontWeight: "700" },
  permissionsBox: { marginTop: 6, marginBottom: 14 },
  permissionRow: { minHeight: 45, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, borderTopWidth: 1, borderTopColor: colors.border },
  permissionModule: { flex: 1, color: colors.ink, fontSize: 11, fontWeight: "600" },
  permissionActions: { flexDirection: "row", gap: 5 },
  permissionToggle: { width: 28, height: 28, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.border, borderRadius: 7 },
  permissionToggleActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  permissionToggleText: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  permissionToggleTextActive: { color: "#FFFFFF" },
  helperText: { marginBottom: 13, color: colors.muted, fontSize: 10, lineHeight: 15 },
  formActions: { flexDirection: "row", gap: 9 },
  actionFlex: { flex: 1 },
  groupHeading: { marginTop: 8, marginBottom: 9 },
  groupTitle: { marginBottom: 5, color: colors.navy, fontSize: 16, fontWeight: "800" },
  groupCount: { color: colors.subtle, fontSize: 12 },
  loading: { marginVertical: 25 },
  emptyCard: { padding: 20, marginBottom: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: colors.surface },
  emptyText: { color: colors.muted, fontSize: 12, textAlign: "center" },
  userCard: { padding: 14, marginBottom: 9, borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: colors.surface },
  userHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  userName: { flex: 1, color: colors.navy, fontSize: 14, fontWeight: "800" },
  roleBadge: { paddingVertical: 4, paddingHorizontal: 8, overflow: "hidden", borderRadius: 7, color: colors.statusText, backgroundColor: colors.statusBackground, fontSize: 10, fontWeight: "700" },
  userDetail: { marginTop: 7, color: colors.muted, fontSize: 11, lineHeight: 16 },
  rowActions: { flexDirection: "row", gap: 8, marginTop: 12 },
  actionButton: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6 },
  editButton: { backgroundColor: colors.blue },
  deleteButton: { backgroundColor: colors.danger },
  editText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  deleteText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
});
