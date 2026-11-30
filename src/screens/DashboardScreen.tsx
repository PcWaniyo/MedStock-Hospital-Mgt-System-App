import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { ActionButton, Notice, ScreenTitle } from "../components/Controls";
import type { ApiRequest, ApiRoute } from "../lib/api";
import { colors } from "../lib/theme";
import { getText, rowsFromResponse, type DataRow, type MedStockUser, type PermissionMap } from "../lib/types";

type Props = {
  user: MedStockUser;
  permissions: PermissionMap;
  request: ApiRequest;
  onNavigate: (moduleName: string) => void;
};

type DashboardData = {
  pendingApprovals: number | null;
  pendingOrders: number | null;
  lowStock: number | null;
  equipmentAttention: number | null;
  todaySessions: DataRow[] | null;
  totalSessions: number | null;
};

const modules = [
  "Items",
  "Inventory",
  "Transactions",
  "Orders",
  "Order Items",
  "Suppliers",
  "Equipment",
  "Maintenance",
  "Users",
  "Access Control",
];

function canView(user: MedStockUser, permissions: PermissionMap, moduleName: string) {
  return user.Role === "Admin" || Boolean(permissions[moduleName]?.CanView);
}

export default function DashboardScreen({ user, permissions, request, onNavigate }: Props) {
  const [overview, setOverview] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchFor = (moduleName: string, route: ApiRoute) =>
      canView(user, permissions, moduleName) ? request(route) : Promise.resolve([]);
    const isAdmin = user.Role === "Admin";

    Promise.all([
      fetchFor("Items", { endpoint: "items" }),
      fetchFor("Inventory", { endpoint: "inventory" }),
      fetchFor("Orders", { endpoint: "management", resource: "orders" }),
      fetchFor("Equipment", { endpoint: "management", resource: "equipment" }),
      isAdmin ? request({ endpoint: "auth", action: "registrations" }) : Promise.resolve([]),
      isAdmin ? request({ endpoint: "auth", action: "sessions" }) : Promise.resolve([]),
    ])
      .then(([itemResponse, inventoryResponse, orderResponse, equipmentResponse, approvalResponse, sessionResponse]) => {
        if (!active) return;
        const items = rowsFromResponse<DataRow>(itemResponse);
        const inventory = rowsFromResponse<DataRow>(inventoryResponse);
        const orders = rowsFromResponse<DataRow>(orderResponse);
        const equipment = rowsFromResponse<DataRow>(equipmentResponse);
        const approvals = rowsFromResponse<DataRow>(approvalResponse);
        const sessions = rowsFromResponse<DataRow>(sessionResponse);
        const stockByItem = new Map<string, number>();
        inventory.forEach((record) => {
          const itemId = getText(record.ItemID);
          stockByItem.set(itemId, (stockByItem.get(itemId) || 0) + Number(record.QuantityInStock || 0));
        });

        const today = new Date().toDateString();
        const canSeeLowStock = canView(user, permissions, "Items") &&
          canView(user, permissions, "Inventory");
        const canSeeMaintenance = canView(user, permissions, "Equipment") &&
          canView(user, permissions, "Maintenance");
        const todaySessions = isAdmin
          ? sessions.filter((session) => {
            const loginAt = new Date(`${getText(session.LoginAt).replace(" ", "T")}Z`);
            return !Number.isNaN(loginAt.getTime()) && loginAt.toDateString() === today;
          })
          : null;

        setOverview({
          pendingApprovals: isAdmin ? approvals.length : null,
          pendingOrders: canView(user, permissions, "Orders")
            ? orders.filter((record) => getText(record.Status).toLowerCase() === "pending").length
            : null,
          lowStock: canSeeLowStock
            ? items.filter((item) =>
              (stockByItem.get(getText(item.ItemID)) || 0) <= Number(item.ReorderPoint || 0),
            ).length
            : null,
          equipmentAttention: canSeeMaintenance
            ? equipment.filter((record) => {
              const condition = getText(record.EquipmentCondition).toLowerCase();
              const schedule = getText(record.MaintenanceSchedule).slice(0, 10);
              return condition.includes("repair") ||
                condition === "out of service" ||
                (/^\d{4}-\d{2}-\d{2}$/.test(schedule) && schedule <= today);
            }).length
            : null,
          todaySessions,
          totalSessions: isAdmin ? sessions.length : null,
        });
        setError("");
      })
      .catch((loadError) => {
        if (active) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load dashboard actions.");
        }
      });

    return () => {
      active = false;
    };
  }, [permissions, request, user]);

  const actions: {
    module: string;
    title: string;
    description: string;
    count: number | null | undefined;
    link: string;
  }[] = [];

  if (user.Role === "Admin") {
    actions.push({
      module: "Users",
      title: "Registration approvals",
      description: "Review staff access requests",
      count: overview?.pendingApprovals,
      link: "Review approvals",
    });
  }
  if (canView(user, permissions, "Orders")) {
    actions.push({
      module: "Orders",
      title: "Pending orders",
      description: "Orders awaiting action",
      count: overview?.pendingOrders,
      link: "Review orders",
    });
  }
  if (canView(user, permissions, "Items") && canView(user, permissions, "Inventory")) {
    actions.push({
      module: "Inventory",
      title: "Low-stock items",
      description: "Items at or below reorder point",
      count: overview?.lowStock,
      link: "Review inventory",
    });
  }
  if (canView(user, permissions, "Equipment") && canView(user, permissions, "Maintenance")) {
    actions.push({
      module: "Maintenance",
      title: "Equipment needing attention",
      description: "Repair, out-of-service, or maintenance due",
      count: overview?.equipmentAttention,
      link: "Review maintenance",
    });
  }

  const quickModules = modules.filter((name) => canView(user, permissions, name));
  if (actions.length === 0) {
    actions.push({
      module: quickModules[0] || "Dashboard",
      title: "Pending approvals and actions",
      description: "No tracked follow-ups are pending for your assigned modules",
      count: overview ? 0 : undefined,
      link: quickModules.length ? `Open ${quickModules[0]}` : "Dashboard",
    });
  }

  return (
    <View>
      <ScreenTitle title="Immediate actions" eyebrow="" />
      {error ? <Notice>{error}</Notice> : null}
      {!overview && !error ? (
        <View style={styles.loadingState}>
          <ActivityIndicator color={colors.teal} />
          <Text style={styles.loadingText}>Loading your actions…</Text>
        </View>
      ) : null}

      {overview && actions.length === 0 ? (
        <View style={styles.emptyCard}><Text style={styles.emptyText}>No action counts are available for your assigned modules.</Text></View>
      ) : null}
      {overview ? actions.map((action) => (
        <Pressable
          accessibilityRole="button"
          key={action.title}
          onPress={() => onNavigate(action.module)}
          style={styles.actionCard}
        >
          <View style={styles.actionCopy}>
            <Text style={styles.actionName}>{action.title}</Text>
            <Text style={styles.actionLink}>{action.link}</Text>
          </View>
          <Text style={styles.actionCount}>{action.count ?? "—"}</Text>
        </Pressable>
      )) : null}

      {user.Role === "Admin" && overview?.todaySessions ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sign-ins today. Open the complete sign-in history and actions."
          onPress={() => onNavigate("Sign-ins")}
          style={styles.signinCard}
        >
          <View style={styles.signinHeading}>
            <Text style={styles.sectionTitle}>Sign-ins today</Text>
            <Text style={styles.signinCount}>{overview.todaySessions.length}</Text>
          </View>
          {overview.todaySessions.length === 0 ? (
            <Text style={styles.emptyText}>No sign-ins recorded today.</Text>
          ) : overview.todaySessions.slice(0, 5).map((session) => (
            <View key={getText(session.SessionHash)} style={styles.signinRow}>
              <Text style={styles.signinUser}>{getText(session.Username)}</Text>
              <Text style={styles.signinTime}>
                {new Date(`${getText(session.LoginAt).replace(" ", "T")}Z`).toLocaleTimeString()}
              </Text>
            </View>
          ))}
        </Pressable>
      ) : null}

      {user.Role === "Admin" ? (
        <View style={styles.signinHistoryCard}>
          <View style={styles.signinHeading}>
            <Text style={styles.sectionTitle}>Sign-in history</Text>
            <Text style={styles.signinCount}>{overview?.totalSessions ?? 0}</Text>
          </View>
          <ActionButton
            title="Open sign-in history"
            variant="ocean"
            onPress={() => onNavigate("Sign-ins")}
          />
          <ActionButton
            title="Clear history"
            variant="danger"
            onPress={() => {
              Alert.alert(
                "Clear sign-in history?",
                "Clear all sign-in and action history across the whole system?",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Clear",
                    style: "destructive",
                    onPress: async () => {
                      try {
                        await request({ endpoint: "auth", action: "clear-history" }, { method: "POST" });
                        setOverview((current) => current ? {
                          ...current,
                          todaySessions: [],
                          totalSessions: 0,
                        } : current);
                        setError("");
                      } catch (clearError) {
                        setError(clearError instanceof Error ? clearError.message : "Unable to clear sign-in history.");
                      }
                    },
                  },
                ],
              );
            }}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  loadingState: { flexDirection: "row", alignItems: "center", gap: 9, paddingVertical: 14 },
  loadingText: { color: colors.muted, fontSize: 12 },
  actionCard: { minHeight: 76, flexDirection: "row", alignItems: "center", gap: 12, padding: 14, marginBottom: 9, borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.surface },
  actionCopy: { flex: 1 },
  actionName: { color: colors.ink, fontSize: 13, fontWeight: "700" },
  actionDescription: { marginTop: 4, color: colors.muted, fontSize: 11 },
  actionLink: { marginTop: 7, color: colors.ocean, fontSize: 11, fontWeight: "700" },
  actionCount: { minWidth: 32, color: colors.navy, fontSize: 25, fontWeight: "800", textAlign: "right" },
  signinCard: { padding: 15, marginTop: 8, marginBottom: 18, borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: colors.surface },
  signinHistoryCard: { padding: 15, marginTop: 4, marginBottom: 18, borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: colors.surface, gap: 8 },
  signinHeading: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  sectionTitle: { color: colors.navy, fontSize: 16, fontWeight: "800" },
  signinCount: { color: colors.navy, fontSize: 20, fontWeight: "800" },
  sectionDescription: { marginTop: 4, marginBottom: 10, color: colors.muted, fontSize: 11, lineHeight: 16 },
  signinRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 9, borderTopWidth: 1, borderTopColor: colors.border },
  signinUser: { color: colors.ink, fontSize: 12, fontWeight: "600" },
  signinTime: { color: colors.muted, fontSize: 12 },
  emptyCard: { padding: 14, marginBottom: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 10, backgroundColor: colors.surface },
  emptyText: { color: colors.muted, fontSize: 12 },
  moduleCard: { minHeight: 48, justifyContent: "center", paddingHorizontal: 14, marginBottom: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 9, backgroundColor: colors.surface },
});
