import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { colors } from "../lib/theme";

export default function LoadingScreen({ message }: { message: string }) {
  return (
    <View style={styles.container}>
      <Text style={styles.brand}>MedStock</Text>
      <ActivityIndicator color={colors.teal} style={styles.spinner} />
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
    backgroundColor: colors.background,
  },
  brand: { color: colors.navy, fontSize: 22, fontWeight: "800" },
  spinner: { marginTop: 26 },
  message: { marginTop: 12, color: colors.muted, fontSize: 13 },
});
