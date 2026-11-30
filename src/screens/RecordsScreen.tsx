import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import {
  ActionButton,
  DatePickerField,
  Notice,
  ScreenTitle,
  SelectField,
  TextField,
  type SelectOption,
} from "../components/Controls";
import {
  getSourceId,
  getSourceLabel,
  moduleConfigs,
  type FieldConfig,
  type LookupName,
  type ModuleConfig,
} from "../lib/dataConfigs";
import type { ApiRoute } from "../lib/api";
import { colors } from "../lib/theme";
import { getText, rowsFromResponse, type DataRow } from "../lib/types";

type Props = {
  moduleName: string;
  request: <T = unknown>(route: ApiRoute, options?: { method?: "GET" | "POST" | "PUT" | "DELETE"; body?: unknown }) => Promise<T>;
  canCreate: boolean;
  canEdit: boolean;
  canDelete: boolean;
  canApprove?: boolean;
};

function emptyForm(config: ModuleConfig): Record<string, string> {
  return Object.fromEntries(config.fields.map((field) => [
    field.name,
    field.name === "Status" ? "Pending" : "",
  ]));
}

function getRowLabel(config: ModuleConfig, row: DataRow): string {
  return getText(row[config.idField], "");
}

function todayDateValue(): string {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

function minimumDateForField(
  field: FieldConfig,
  dateMinimums: Record<string, string>,
): string {
  return dateMinimums[field.name] || todayDateValue();
}

function displayValue(
  column: ModuleConfig["columns"][number],
  row: DataRow,
  lookups: Partial<Record<LookupName, DataRow[]>>,
): string {
  if (column.name === "EquipmentCondition") {
    return getText(row[column.name]) || "—";
  }
  const value = row[column.name];
  if (column.source && value !== null && value !== undefined) {
    const related = (lookups[column.source] || []).find(
      (entry) => String(entry[getSourceId(column.source!)]) === String(value),
    );
    if (related) return getSourceLabel(column.source, related);
    if (column.optionalRelation && value === null) return column.optionalRelation;
    return "—";
  }
  if ((value === null || value === undefined || value === "") && column.optionalRelation) {
    return column.optionalRelation;
  }
  if (value === null || value === undefined || value === "") return "—";
  if (column.currency) return `UGX ${Number(value).toLocaleString("en-UG")}`;
  return String(value);
}

function fieldOptions(
  field: FieldConfig,
  lookups: Partial<Record<LookupName, DataRow[]>>,
): SelectOption[] {
  if (field.options) return field.options.map((value) => ({ label: value, value }));
  if (!field.source) return [];
  const options = (lookups[field.source] || []).map((row) => ({
    label: getSourceLabel(field.source!, row),
    value: String(row[getSourceId(field.source!)] ?? ""),
  })).filter((option) => option.value !== "");
  if (field.optional) options.unshift({ label: "None", value: "" });
  return options;
}

export default function RecordsScreen({ moduleName, request, canCreate, canEdit, canDelete, canApprove = false }: Props) {
  const config = moduleConfigs[moduleName];
  const screenTitle = moduleName === "Items" ? "Hospital Items" : `${moduleName} Management`;
  const listTitle = moduleName === "Items"
    ? "Registered Items"
    : moduleName === "Inventory"
      ? "Registered Inventory"
      : config.readOnly
        ? "Transaction history"
        : `Registered ${moduleName.toLowerCase()}`;
  const { width } = useWindowDimensions();
  const compact = width < 480;
  const [records, setRecords] = useState<DataRow[]>([]);
  const [lookups, setLookups] = useState<Partial<Record<LookupName, DataRow[]>>>({});
  const [form, setForm] = useState<Record<string, string>>(() => emptyForm(config));
  const [dateMinimums, setDateMinimums] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [approvals, setApprovals] = useState<Record<string, DataRow>>({});

  const lookupEntries = useMemo(
    () => Object.entries(config.lookups || {}) as [LookupName, ApiRoute][],
    [config],
  );

  const loadRecords = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const recordResponse = await request(config.listRoute);
      setRecords(rowsFromResponse<DataRow>(recordResponse));
      const lookupResponses = await Promise.all(
        lookupEntries.map(([, route]) => request(route).catch((lookupError: unknown) => {
          if (
            lookupError instanceof Error &&
            "status" in lookupError &&
            lookupError.status === 403
          ) {
            return [];
          }
          throw lookupError;
        })),
      );
      if (canApprove) {
        const approvalResponse = await request(
          { endpoint: "auth", action: "record-approvals", resource: config.listRoute.resource },
        );
        const approvalRows = rowsFromResponse<DataRow>(approvalResponse);
        setApprovals(Object.fromEntries(
          approvalRows.map((approval) => [getText(approval.RecordID), approval]),
        ));
      }
      setLookups(Object.fromEntries(lookupEntries.map(([name], index) => [
        name,
        rowsFromResponse<DataRow>(lookupResponses[index]),
      ])) as Partial<Record<LookupName, DataRow[]>>);
    } catch (loadError) {
      setError(
        loadError instanceof Error && (loadError as { status?: number }).status === 403
          ? ""
          : (loadError instanceof Error ? loadError.message : "Unable to load records."),
      );
    } finally {
      setLoading(false);
    }
  }, [canApprove, config, lookupEntries, request]);

  useEffect(() => {
    const timer = setTimeout(() => void loadRecords(), 0);
    return () => clearTimeout(timer);
  }, [loadRecords]);

  function startCreate() {
    setForm(emptyForm(config));
    setDateMinimums({});
    setEditingId(null);
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function startEdit(row: DataRow) {
    setDateMinimums(Object.fromEntries(config.fields
      .filter((field) => field.type === "date")
      .map((field) => [
        field.name,
        getText(row[field.name]) || todayDateValue(),
      ])));
    setForm(Object.fromEntries(config.fields.map((field) => [
      field.name,
      getText(row[field.name]),
    ])));
    setEditingId(getText(row[config.idField]));
    setError("");
    setMessage("");
    setShowForm(true);
  }

  async function saveRecord() {
    const missing = config.fields.find((field) => field.required && !form[field.name].trim());
    if (missing) {
      setError(`${missing.label} is required.`);
      return;
    }
    const invalidNumber = config.fields.find((field) => {
      if (field.type !== "number" || !form[field.name].trim()) return false;
      const value = Number(form[field.name]);
      return !Number.isFinite(value) || (field.min !== undefined && value < field.min);
    });
    if (invalidNumber) {
      setError(`${invalidNumber.label} must be a valid number${invalidNumber.min !== undefined ? ` of at least ${invalidNumber.min}` : ""}.`);
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    const body: Record<string, unknown> = {};
    for (const field of config.fields) {
      const value = form[field.name].trim();
      if (field.type === "number") {
        body[field.name] = value === "" ? null : Number(value);
      } else {
        body[field.name] = value === "" ? null : value;
      }
    }

    try {
      const result = await request<{ message?: string }>(
        { ...config.listRoute, id: editingId ?? undefined },
        { method: editingId === null ? "POST" : "PUT", body },
      );
      setShowForm(false);
      setEditingId(null);
      setForm(emptyForm(config));
      setDateMinimums({});
      setMessage(result?.message || (editingId === null ? "Record saved." : "Record updated."));
      await loadRecords();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Unable to save this record.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteRecord(row: DataRow) {
    const id = row[config.idField];
    if (id === undefined || id === null) {
      setError("This record does not have a valid ID and cannot be deleted.");
      return;
    }
    setError("");
    setMessage("");
    try {
      const result = await request<{ message?: string }>(
        { ...config.listRoute, id: String(id) },
        { method: "DELETE" },
      );
      setMessage(result?.message || "Record deleted.");
      await loadRecords();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete this record.");
    }
  }

  async function setRecordApproval(row: DataRow, status: "Approved" | "Disapproved") {
    setError("");
    setMessage("");
    try {
      await request(
        { endpoint: "auth", action: "set-record-approval" },
        {
          method: "POST",
          body: {
            Resource: config.listRoute.resource,
            RecordID: row[config.idField],
            Status: status,
          },
        },
      );
      setApprovals((previous) => ({
        ...previous,
        [getText(row[config.idField])]: { RecordID: row[config.idField], Status: status },
      }));
      setMessage(status === "Approved" ? "Record approved." : "Record disapproved.");
    } catch (approvalError) {
      setError(approvalError instanceof Error ? approvalError.message : "Unable to update approval.");
    }
  }

  function confirmDelete(row: DataRow) {
    Alert.alert(
      "Delete record?",
      `Delete ${config.title.toLowerCase()} record #${getRowLabel(config, row)}? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete", style: "destructive", onPress: () => void deleteRecord(row) },
      ],
    );
  }

  function renderField(field: FieldConfig) {
    if (field.type === "select") {
      return (
        <SelectField
          key={field.name}
          label={`${field.label}${field.required ? " *" : ""}`}
          value={form[field.name]}
          options={fieldOptions(field, lookups)}
          onChange={(value) => setForm((previous) => ({ ...previous, [field.name]: value }))}
          placeholder={`Select ${field.label.toLowerCase()}`}
        />
      );
    }
    if (field.type === "date") {
      return (
        <DatePickerField
          key={field.name}
          label={`${field.label}${field.required ? " *" : ""}`}
          value={form[field.name]}
          minimumDate={minimumDateForField(field, dateMinimums)}
          required={Boolean(field.required)}
          onChange={(value) => setForm((previous) => ({ ...previous, [field.name]: value }))}
        />
      );
    }
    return (
      <TextField
        key={field.name}
        label={`${field.label}${field.required ? " *" : ""}`}
        value={form[field.name]}
        onChangeText={(value) => setForm((previous) => ({ ...previous, [field.name]: value }))}
        placeholder={
          field.type === "number"
            ? "Enter a number"
            : `Enter ${field.label.toLowerCase()}`
        }
        keyboardType={field.type === "number" ? "decimal-pad" : "default"}
        multiline={field.type === "textarea"}
        secureTextEntry={field.type === "password"}
      />
    );
  }

  function formTitle() {
    if (moduleName === "Items") return editingId === null ? "Register New Item" : "Edit Item";
    if (moduleName === "Inventory") return editingId === null ? "Add New Inventory" : "Edit Inventory";
    if (config.readOnly) return "Record stock movement";
    return editingId === null ? `Add ${moduleName}` : `Edit ${moduleName}`;
  }

  function saveTitle() {
    if (moduleName === "Items") {
      return saving ? "Saving..." : editingId === null ? "Save Item" : "Update Item";
    }
    if (moduleName === "Inventory") {
      return saving ? "Saving..." : editingId === null ? "Save Inventory" : "Save Changes";
    }
    return saving
      ? "Saving…"
      : editingId !== null
        ? "Save changes"
        : config.readOnly
          ? "Record transaction"
          : "Save record";
  }

  function emptyMessage() {
    if (moduleName === "Items") return "No items have been registered yet.";
    if (moduleName === "Inventory") return "No inventory records have been registered yet.";
    return "No records found.";
  }

  function loadingMessage() {
    if (moduleName === "Items") return "Loading items...";
    if (moduleName === "Inventory") return "Loading inventory records...";
    return "Loading records…";
  }

  return (
    <View>
      <ScreenTitle title={screenTitle} />

      {error ? <Notice>{error}</Notice> : null}
      {message ? <Notice tone="success">{message}</Notice> : null}

      <View style={[styles.toolbar, compact && styles.compactToolbar]}>
        {canCreate ? (
          <ActionButton
            title={config.createLabel || "Add New"}
            variant="ocean"
            onPress={startCreate}
          />
        ) : <View style={styles.toolbarSpacer} />}
        <ActionButton
          title={moduleName === "Items" ? "Refresh Items" : loading ? "Refreshing…" : "Refresh"}
          variant="secondary"
          onPress={() => void loadRecords()}
          loading={loading}
        />
      </View>

      {showForm ? (
        <View style={styles.formCard}>
          <Text style={styles.cardTitle}>{formTitle()}</Text>
          {config.fields.map(renderField)}
          <View style={styles.formActions}>
            <View style={styles.actionFlex}>
              <ActionButton
                title={saveTitle()}
                variant="save"
                onPress={() => void saveRecord()}
                loading={saving}
              />
            </View>
            <View style={styles.actionFlex}>
              <ActionButton
                title="Cancel"
                variant="secondary"
                onPress={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setForm(emptyForm(config));
                  setError("");
                }}
              />
            </View>
          </View>
        </View>
      ) : null}

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>{listTitle}</Text>
        {!["Items", "Inventory"].includes(moduleName) ? (
          <Text style={styles.listCount}>{records.length} {records.length === 1 ? "record" : "records"}</Text>
        ) : null}
      </View>

      {loading && records.length === 0 ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator color={colors.teal} />
          <Text style={styles.loadingText}>{loadingMessage()}</Text>
        </View>
      ) : records.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>{emptyMessage()}</Text>
        </View>
      ) : records.map((row) => (
        <View
          key={String(row[config.idField] ?? `${moduleName}-${records.indexOf(row)}`)}
          style={[styles.recordCard, compact && styles.compactRecordCard]}
        >
          <View style={styles.recordHeading}>
            <Text style={styles.recordTitle}>
              {getText(row[config.columns[0]?.name], config.title)}
            </Text>
            <Text style={styles.recordId}>#{getRowLabel(config, row)}</Text>
          </View>
          {config.columns.slice(1).map((column) => (
            <View key={column.name} style={[styles.recordLine, compact && styles.compactRecordLine]}>
              <Text style={[styles.recordLabel, compact && styles.compactRecordText]}>{column.label}</Text>
              <Text style={[styles.recordValue, compact && styles.compactRecordText]} numberOfLines={2}>
                {displayValue(column, row, lookups)}
              </Text>
            </View>
          ))}
          {(canApprove || (!config.readOnly && (canEdit || canDelete))) ? (
            <View style={[styles.recordActions, compact && styles.compactRecordActions]}>
              {canEdit ? (
                <Pressable accessibilityRole="button" onPress={() => startEdit(row)} style={[styles.actionButton, styles.editButton]}>
                  <Text style={styles.editText}>Edit</Text>
                </Pressable>
              ) : null}
              {canDelete ? (
                <Pressable accessibilityRole="button" onPress={() => confirmDelete(row)} style={[styles.actionButton, styles.deleteButton]}>
                  <Text style={styles.deleteText}>Delete</Text>
                </Pressable>
              ) : null}
              {canApprove ? (
                <>
                  <Pressable accessibilityRole="button" onPress={() => void setRecordApproval(row, "Approved")} style={[styles.actionButton, styles.editButton]}>
                    <Text style={styles.editText}>
                      {approvals[getText(row[config.idField])]?.Status === "Approved" ? "Approved" : "Approve"}
                    </Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" onPress={() => void setRecordApproval(row, "Disapproved")} style={[styles.actionButton, styles.deleteButton]}>
                    <Text style={styles.deleteText}>
                      {approvals[getText(row[config.idField])]?.Status === "Disapproved" ? "Disapproved" : "Disapprove"}
                    </Text>
                  </Pressable>
                </>
              ) : null}
            </View>
          ) : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: "row", alignItems: "center", gap: 9, marginBottom: 15 },
  compactToolbar: { flexWrap: "wrap", gap: 8 },
  toolbarSpacer: { flex: 1 },
  formCard: { padding: 16, marginBottom: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 13, backgroundColor: colors.surface },
  cardTitle: { marginBottom: 15, color: colors.navy, fontSize: 16, fontWeight: "800" },
  formActions: { flexDirection: "row", gap: 10, marginTop: 4 },
  actionFlex: { flex: 1 },
  listHeader: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginTop: 4, marginBottom: 10 },
  listTitle: { color: colors.navy, fontSize: 16, fontWeight: "800" },
  listCount: { color: colors.muted, fontSize: 11 },
  loadingBox: { minHeight: 140, alignItems: "center", justifyContent: "center", gap: 9 },
  loadingText: { color: colors.muted, fontSize: 12 },
  emptyCard: { padding: 24, alignItems: "center", borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.surface },
  emptyTitle: { color: colors.navy, fontSize: 15, fontWeight: "800" },
  emptyText: { marginTop: 7, color: colors.muted, fontSize: 12, textAlign: "center" },
  recordCard: { padding: 15, marginBottom: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 12, backgroundColor: colors.surface },
  compactRecordCard: { padding: 14, marginBottom: 10 },
  recordHeading: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10, paddingBottom: 11, marginBottom: 4, borderBottomWidth: 1, borderBottomColor: colors.lineBorder },
  recordTitle: { flex: 1, color: colors.navy, fontSize: 14, fontWeight: "800" },
  recordId: { color: colors.muted, fontSize: 10 },
  recordLine: { flexDirection: "row", justifyContent: "space-between", gap: 12, paddingVertical: 6 },
  compactRecordLine: { gap: 8 },
  recordLabel: { flex: 0.9, color: colors.muted, fontSize: 12 },
  recordValue: { flex: 1.1, color: colors.ink, fontSize: 12, textAlign: "right" },
  compactRecordText: { fontSize: 12 },
  recordActions: { flexDirection: "row", justifyContent: "flex-end", gap: 12, paddingTop: 10, marginTop: 5, borderTopWidth: 1, borderTopColor: colors.lineBorder },
  compactRecordActions: { flexWrap: "wrap", justifyContent: "flex-start", gap: 8 },
  actionButton: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 6 },
  editButton: { backgroundColor: colors.blue },
  deleteButton: { backgroundColor: colors.danger },
  editText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  deleteText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
});
