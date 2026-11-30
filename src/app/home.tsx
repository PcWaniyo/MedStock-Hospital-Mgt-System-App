import { Redirect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Pressable,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { ActionButton, Notice } from "../components/Controls";
import DashboardScreen from "../screens/DashboardScreen";
import RecordsScreen from "../screens/RecordsScreen";
import SettingsScreen from "../screens/SettingsScreen";
import UserAdminScreen from "../screens/UserAdminScreen";
import { useAuth } from "../lib/AuthContext";
import { SessionActivityProvider } from "../lib/SessionActivityContext";
import { colors } from "../lib/theme";
import type { PermissionMap } from "../lib/types";

const modules = [
  { name: "Dashboard" },
  { name: "Items" },
  { name: "Inventory" },
  { name: "Transactions" },
  { name: "Orders" },
  { name: "Order Items" },
  { name: "Suppliers" },
  { name: "Equipment" },
  { name: "Maintenance" },
  { name: "Users" },
  { name: "Access Control" },
];

export default function HomeRoute() {
  const router = useRouter();
  const {
    session,
    request,
    signOut,
    connectionError,
    signInRequired,
    signOutPending,
    continueToSignIn,
  } = useAuth();
  const { width } = useWindowDimensions();
  const compact = width < 480;
  const [activeModule, setActiveModule] = useState("Dashboard");
  const [drawerVisible, setDrawerVisible] = useState(false);
  const lastActivity = useRef<number | null>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const idleTimeout = (session?.idleTimeoutSeconds || 300) * 1000;

  const finishSession = useCallback(async () => {
    await signOut("You were signed out after five minutes of inactivity. Please sign in again.");
  }, [signOut]);

  const recordActivity = useCallback(() => {
    lastActivity.current = Date.now();
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => void finishSession(), idleTimeout);
  }, [finishSession, idleTimeout]);

  useEffect(() => {
    if (!session || signInRequired) return undefined;
    recordActivity();
    const heartbeat = setInterval(() => {
      if (lastActivity.current !== null && Date.now() - lastActivity.current < 60_000) {
        request({ endpoint: "auth", action: "heartbeat" }, { method: "POST" }).catch((error) => {
        });
      }
    }, 60_000);
    return () => {
      clearInterval(heartbeat);
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, [recordActivity, request, session, signInRequired]);

  useEffect(() => {
    if (!signInRequired) return undefined;
    const timer = setTimeout(() => setDrawerVisible(false), 0);
    return () => clearTimeout(timer);
  }, [signInRequired]);

  if (!session) return <Redirect href="/" />;

  const activeSession = session;
  const permissions: PermissionMap = activeSession.permissions || {};
  const canAccess = (name: string, action: "View" | "Create" | "Edit" | "Delete") =>
    activeSession.user.Role === "Admin" || Boolean(permissions[name]?.[`Can${action}`]);
  const visibleModules = modules.filter(({ name }) =>
    name === "Dashboard" || canAccess(name, "View"),
  );
  const navigationItems = [...visibleModules, { name: "Settings" }];

  function navigate(moduleName: string) {
    setActiveModule(moduleName);
    setDrawerVisible(false);
  }

  function renderActiveModule() {
    if (activeModule === "Dashboard") {
      return (
        <DashboardScreen
          user={activeSession.user}
          permissions={permissions}
          request={request}
          onNavigate={navigate}
        />
      );
    }
    if (activeModule === "Users") {
      return <UserAdminScreen currentUser={activeSession.user} request={request} />;
    }
    if (activeModule === "Settings") {
      return <SettingsScreen user={activeSession.user} />;
    }
    return (
      <RecordsScreen
        key={activeModule}
        moduleName={activeModule}
        request={request}
        canCreate={canAccess(activeModule, "Create")}
        canEdit={canAccess(activeModule, "Edit")}
        canDelete={canAccess(activeModule, "Delete")}
        canApprove={
          ["Finance", "Admin"].includes(activeSession.user.Role) &&
          ["Inventory", "Order Items", "Maintenance"].includes(activeModule)
        }
      />
    );
  }

  return (
    <SessionActivityProvider value={recordActivity}>
      <View style={styles.root} onTouchStart={recordActivity}>
        <View style={[styles.header, compact && styles.compactHeader]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open navigation menu"
            onPress={() => {
              recordActivity();
              setDrawerVisible(true);
            }}
            style={styles.menuButton}
          >
            <Text style={styles.menuText}>Menu</Text>
          </Pressable>
          <View style={styles.brandRow}>
            <View style={styles.brandCopy}>
              <Text style={[styles.brandName, compact && styles.compactBrandName]}>MedStock</Text>
              <Text numberOfLines={1} style={styles.brandRole}>
                {activeSession.user.Username} · {activeSession.user.Role}
              </Text>
            </View>
          </View>
          <View style={[styles.signOutButton, compact && styles.compactSignOutButton]}>
            <ActionButton
              title="Sign out"
              variant="dark"
              onPress={async () => {
                await signOut();
                router.replace("/");
              }}
            />
          </View>
        </View>

        <ScrollView
          style={styles.pageScroll}
          contentContainerStyle={[styles.content, compact && styles.compactContent]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {connectionError ? <Notice>{connectionError}</Notice> : null}
          {renderActiveModule()}
        </ScrollView>

        <Modal
          visible={drawerVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setDrawerVisible(false)}
        >
          <View style={styles.drawerOverlay}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close navigation menu"
              onPress={() => setDrawerVisible(false)}
              style={styles.drawerBackdrop}
            />
            <View style={[styles.drawerPanel, { width: Math.min(width * 0.86, 320) }]}>
              <View style={styles.drawerHeader}>
                <View>
                  <Text style={styles.drawerBrand}>MedStock</Text>
                  <Text style={styles.drawerSubtitle}>Hospital Inventory</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Close navigation menu"
                  onPress={() => setDrawerVisible(false)}
                  style={styles.drawerClose}
                >
                  <Text style={styles.drawerCloseText}>Close</Text>
                </Pressable>
              </View>
              <Text style={styles.drawerLabel}>MAIN MENU</Text>
              <ScrollView contentContainerStyle={styles.drawerItems}>
                {navigationItems.map((item) => {
                  const selected = activeModule === item.name;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      key={item.name}
                      onPress={() => navigate(item.name)}
                      style={[styles.drawerItem, selected && styles.selectedDrawerItem]}
                    >
                      <Text style={[styles.drawerItemText, selected && styles.selectedDrawerItemText]}>
                        {item.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              <View style={styles.drawerFooter}>
                <Text style={styles.drawerUser}>{activeSession.user.Username}</Text>
                <Text style={styles.drawerRole}>{activeSession.user.Role}</Text>
              </View>
            </View>
          </View>
        </Modal>

        <Modal
          visible={signInRequired}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => {}}
        >
          <View style={styles.expiredOverlay}>
            <View
              accessibilityViewIsModal
              style={styles.expiredCard}
            >
              <Text accessibilityRole="alert" style={styles.expiredReason}>
                You were signed out after five minutes of inactivity. Please sign in again.
              </Text>
              <View style={styles.expiredActions}>
                <Pressable
                  accessibilityRole="button"
                  disabled={signOutPending}
                  onPress={() => {
                    continueToSignIn();
                    router.replace("/");
                  }}
                  style={[styles.expiredSignInButton, signOutPending && styles.expiredDisabled]}
                >
                  <Text style={styles.expiredSignInText}>Sign in again</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      </View>
    </SessionActivityProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, minHeight: 0, overflow: "hidden", backgroundColor: colors.background },
  header: { flexShrink: 0, flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 16, paddingTop: 9, paddingBottom: 12, backgroundColor: colors.surface },
  compactHeader: { gap: 8, paddingHorizontal: 12, paddingTop: 12, paddingBottom: 10 },
  menuButton: { minWidth: 62, height: 38, alignItems: "center", justifyContent: "center", paddingHorizontal: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 8, backgroundColor: colors.surface },
  menuText: { color: colors.buttonText, fontSize: 13, fontWeight: "600" },
  brandRow: { flex: 1, flexDirection: "row", alignItems: "center" },
  brandCopy: { flex: 1 },
  brandName: { color: colors.navy, fontSize: 14, fontWeight: "800" },
  compactBrandName: { fontSize: 16 },
  brandRole: { marginTop: 3, color: colors.muted, fontSize: 10 },
  signOutButton: { width: 92 },
  compactSignOutButton: { width: 84 },
  pageScroll: { flex: 1, minHeight: 0 },
  content: { flexGrow: 1, width: "100%", maxWidth: 760, alignSelf: "center", padding: 16, paddingBottom: 35 },
  compactContent: { paddingHorizontal: 12, paddingTop: 14, paddingBottom: 28 },
  drawerOverlay: { flex: 1, flexDirection: "row" },
  drawerBackdrop: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(12, 31, 48, 0.4)" },
  drawerPanel: { height: "100%", paddingTop: 24, paddingHorizontal: 16, paddingBottom: 18, backgroundColor: colors.sidebar },
  drawerHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8, paddingHorizontal: 8, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: "#315069" },
  drawerBrand: { color: colors.surface, fontSize: 19, fontWeight: "800" },
  drawerSubtitle: { marginTop: 4, color: colors.sidebarMuted, fontSize: 12 },
  drawerClose: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, backgroundColor: colors.sidebarActive },
  drawerCloseText: { color: colors.surface, fontSize: 12, fontWeight: "700" },
  drawerLabel: { paddingHorizontal: 10, marginTop: 16, marginBottom: 11, color: colors.sidebarLabel, fontSize: 10, fontWeight: "700", letterSpacing: 1.5 },
  drawerItems: { flexGrow: 1, gap: 5, paddingBottom: 16 },
  drawerItem: { minHeight: 46, justifyContent: "center", paddingHorizontal: 13, borderRadius: 9 },
  selectedDrawerItem: { paddingLeft: 10, borderLeftWidth: 3, borderLeftColor: colors.sidebarAccent, backgroundColor: colors.sidebarActive },
  drawerItemText: { color: colors.sidebarText, fontSize: 13, fontWeight: "500" },
  selectedDrawerItemText: { color: colors.surface, fontWeight: "700" },
  drawerFooter: { paddingTop: 18, paddingHorizontal: 5, borderTopWidth: 1, borderTopColor: "#315069" },
  drawerUser: { marginBottom: 4, color: colors.surface, fontSize: 12, fontWeight: "700" },
  drawerRole: { color: colors.sidebarMuted, fontSize: 12 },
  expiredOverlay: { flex: 1, alignItems: "center", justifyContent: "center", padding: 12, backgroundColor: "rgba(12, 31, 48, 0.62)" },
  expiredCard: { width: "100%", maxWidth: 440, paddingVertical: 24, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 16, backgroundColor: colors.surface, gap: 10 },
  expiredReason: { color: colors.danger, fontSize: 14, lineHeight: 20 },
  expiredActions: { alignItems: "center" },
  expiredSignInButton: { width: 180, minHeight: 60, alignItems: "center", justifyContent: "center", paddingHorizontal: 16, borderWidth: 1, borderColor: colors.success, borderRadius: 10, backgroundColor: colors.success },
  expiredSignInText: { color: colors.surface, fontSize: 17, fontWeight: "800" },
  expiredDisabled: { opacity: 0.6 },
  footer: { paddingTop: 19, color: colors.muted, fontSize: 9, textAlign: "center" },
});
