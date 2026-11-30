import { createElement, useState } from "react";
import DateTimePicker from "@react-native-community/datetimepicker";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from "react-native";
import { useSessionActivity } from "../lib/SessionActivityContext";
import { colors } from "../lib/theme";

export type SelectOption = { label: string; value: string };

export function ActionButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  loading = false,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "success" | "dark" | "warning" | "ocean" | "save";
  disabled?: boolean;
  loading?: boolean;
}) {
  const recordActivity = useSessionActivity();
  const buttonStyle = variant === "primary"
    ? styles.primaryButton
    : variant === "danger"
      ? styles.dangerButton
      : variant === "success"
        ? styles.successButton
        : variant === "dark"
          ? styles.darkButton
          : variant === "warning"
            ? styles.warningButton
            : variant === "ocean"
              ? styles.oceanButton
              : variant === "save"
                ? styles.saveButton
                : styles.secondaryButton;
  const textStyle = variant === "secondary" ? styles.secondaryButtonText : styles.primaryButtonText;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled || loading}
      onPress={() => {
        recordActivity();
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        buttonStyle,
        pressed && !disabled && styles.pressed,
        (disabled || loading) && styles.disabled,
      ]}
    >
      {loading
        ? <ActivityIndicator color={variant === "secondary" ? colors.teal : "#FFFFFF"} />
        : <Text style={textStyle}>{title}</Text>}
    </Pressable>
  );
}

export function Notice({
  children,
  tone = "error",
}: {
  children: string;
  tone?: "error" | "success" | "info";
}) {
  if (!children) return null;
  const toneStyle = tone === "success"
    ? styles.successNotice
    : tone === "info"
      ? styles.infoNotice
      : styles.errorNotice;
  const textStyle = tone === "success"
    ? styles.successNoticeText
    : tone === "info"
      ? styles.infoNoticeText
      : styles.errorNoticeText;
  return <Text accessibilityRole="alert" style={[styles.notice, toneStyle, textStyle]}>{children}</Text>;
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = "default",
  autoCapitalize = "none",
  multiline = false,
  helper,
  editable = true,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  multiline?: boolean;
  helper?: string;
  editable?: boolean;
}) {
  const recordActivity = useSessionActivity();
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onFocus={recordActivity}
        onChangeText={(text) => {
          recordActivity();
          onChangeText(text);
        }}
        placeholder={placeholder}
        placeholderTextColor={colors.subtle}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        editable={editable}
        multiline={multiline}
        textAlignVertical={multiline ? "top" : "center"}
        style={[styles.input, multiline && styles.multilineInput, !editable && styles.readOnlyInput]}
      />
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
    </View>
  );
}

function dateValue(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDateValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function DatePickerField({
  label,
  value,
  minimumDate,
  required = false,
  onChange,
}: {
  label: string;
  value: string;
  minimumDate: string;
  required?: boolean;
  onChange: (value: string) => void;
}) {
  const [visible, setVisible] = useState(false);
  const [pendingDate, setPendingDate] = useState(() =>
    dateValue(value && value >= minimumDate ? value : minimumDate),
  );
  const recordActivity = useSessionActivity();
  const selectedDate = value && value >= minimumDate ? value : minimumDate;

  if (Platform.OS === "web") {
    return (
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>{label}</Text>
        {createElement("input", {
          type: "date",
          value,
          min: minimumDate,
          required,
          onChange: (event) => onChange(event.currentTarget.value),
          style: {
            minHeight: 46,
            padding: 12,
            border: `1px solid ${colors.inputBorder}`,
            borderRadius: 9,
            backgroundColor: colors.surface,
            color: colors.ink,
            fontSize: 14,
          },
        })}
      </View>
    );
  }

  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.dateFieldRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${value || "Choose date"}`}
          onPress={() => {
            recordActivity();
            setPendingDate(dateValue(selectedDate));
            setVisible(true);
          }}
          style={[styles.input, styles.datePickerButton]}
        >
          <Text style={value ? styles.selectText : styles.placeholder}>
            {value || "Choose date"}
          </Text>
        </Pressable>
        {!required && value ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              recordActivity();
              onChange("");
            }}
            style={styles.dateClearButton}
          >
            <Text style={styles.closeText}>Clear</Text>
          </Pressable>
        ) : null}
      </View>
      {Platform.OS === "android" && visible ? (
        <DateTimePicker
          value={dateValue(selectedDate)}
          minimumDate={dateValue(minimumDate)}
          mode="date"
          display="calendar"
          onChange={(event, date) => {
            setVisible(false);
            if (event.type === "set" && date) onChange(formatDateValue(date));
          }}
        />
      ) : null}
      {Platform.OS === "ios" ? (
        <Modal
          visible={visible}
          transparent
          animationType="slide"
          onRequestClose={() => setVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.optionSheet}>
              <View style={styles.sheetHeader}>
                <Text style={styles.sheetTitle}>{label}</Text>
                <Pressable accessibilityRole="button" onPress={() => setVisible(false)}>
                  <Text style={styles.closeText}>Close</Text>
                </Pressable>
              </View>
              <DateTimePicker
                value={pendingDate}
                minimumDate={dateValue(minimumDate)}
                mode="date"
                display="spinner"
                onChange={(_, date) => {
                  if (date) setPendingDate(date);
                }}
              />
              <View style={styles.datePickerActions}>
                {!required && value ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      onChange("");
                      setVisible(false);
                    }}
                  >
                    <Text style={styles.closeText}>Clear</Text>
                  </Pressable>
                ) : <View />}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onChange(formatDateValue(pendingDate));
                    setVisible(false);
                  }}
                >
                  <Text style={styles.closeText}>Done</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  placeholder = "Select an option",
  helper,
}: {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  helper?: string;
}) {
  const [visible, setVisible] = useState(false);
  const recordActivity = useSessionActivity();
  const selected = options.find((option) => option.value === value);
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        onPress={() => {
          recordActivity();
          setVisible(true);
        }}
        style={styles.input}
      >
        <Text style={selected ? styles.selectText : styles.placeholder}>{selected?.label ?? placeholder}</Text>
      </Pressable>
      {helper ? <Text style={styles.helper}>{helper}</Text> : null}
      <Modal visible={visible} transparent animationType="slide" onRequestClose={() => setVisible(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.optionSheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>{label}</Text>
              <Pressable accessibilityRole="button" onPress={() => setVisible(false)}>
                <Text style={styles.closeText}>Close</Text>
              </Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled">
              {options.map((option) => (
                <Pressable
                  accessibilityRole="button"
                  key={option.value}
                  onPress={() => {
                    recordActivity();
                    onChange(option.value);
                    setVisible(false);
                  }}
                  style={[styles.option, option.value === value && styles.selectedOption]}
                >
                  <Text style={[styles.optionText, option.value === value && styles.selectedOptionText]}>
                    {option.label}
                  </Text>
                </Pressable>
              ))}
              {options.length === 0 && <Text style={styles.emptyOptions}>No options available.</Text>}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export function ScreenTitle({
  title,
  subtitle,
  eyebrow = "MEDSTOCK MANAGEMENT",
}: {
  title: string;
  subtitle?: string;
  eyebrow?: string;
}) {
  return (
    <View style={styles.screenTitle}>
      {eyebrow ? <Text style={styles.screenEyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.screenTitleText}>{title}</Text>
      {subtitle ? <Text style={styles.screenSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  primaryButton: { backgroundColor: colors.teal },
  secondaryButton: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.buttonBorder },
  dangerButton: { backgroundColor: colors.danger },
  successButton: { backgroundColor: colors.success },
  darkButton: { backgroundColor: colors.darkBlue },
  warningButton: { backgroundColor: colors.orange },
  oceanButton: { backgroundColor: colors.ocean },
  saveButton: { backgroundColor: colors.darkGreen },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  secondaryButtonText: { color: colors.buttonText, fontSize: 14, fontWeight: "700" },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.55 },
  notice: { padding: 12, borderRadius: 9, overflow: "hidden", fontSize: 13, lineHeight: 19 },
  errorNotice: { backgroundColor: colors.paleDanger },
  successNotice: { backgroundColor: colors.paleSuccess },
  infoNotice: { backgroundColor: colors.paleBlue },
  errorNoticeText: { color: colors.danger },
  successNoticeText: { color: colors.success },
  infoNoticeText: { color: colors.blue },
  fieldGroup: { gap: 7, marginBottom: 13 },
  label: { color: colors.ink, fontSize: 12, fontWeight: "700" },
  input: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 46,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 9,
    backgroundColor: colors.surface,
    color: colors.ink,
    fontSize: 14,
  },
  dateFieldRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  datePickerButton: { flex: 1 },
  dateClearButton: { paddingHorizontal: 8, paddingVertical: 12 },
  datePickerActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 16,
  },
  multilineInput: { minHeight: 88, paddingTop: 12 },
  readOnlyInput: { backgroundColor: colors.neutralBackground, color: colors.muted },
  helper: { color: colors.muted, fontSize: 11, lineHeight: 16 },
  selectText: { flex: 1, color: colors.ink, fontSize: 14 },
  placeholder: { flex: 1, color: colors.subtle, fontSize: 14 },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(12, 31, 48, 0.42)" },
  optionSheet: {
    maxHeight: "75%",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 28,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    backgroundColor: colors.surface,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 14,
    marginBottom: 5,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  sheetTitle: { color: colors.navy, fontSize: 17, fontWeight: "800" },
  closeText: { color: colors.teal, fontWeight: "700" },
  option: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: colors.lineBorder },
  selectedOption: { backgroundColor: colors.paleTeal },
  optionText: { color: colors.ink, fontSize: 14 },
  selectedOptionText: { color: colors.tealDark, fontWeight: "700" },
  emptyOptions: { paddingVertical: 18, color: colors.muted, textAlign: "center" },
  screenTitle: { marginBottom: 18 },
  screenEyebrow: { marginBottom: 10, color: colors.eyebrow, fontSize: 10, fontWeight: "800", letterSpacing: 1.6 },
  screenTitleText: { color: colors.navy, fontSize: 22, fontWeight: "800" },
  screenSubtitle: { marginTop: 5, color: colors.muted, fontSize: 13, lineHeight: 19 },
});
