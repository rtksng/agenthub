import { colors, spacing } from "../lib/theme";
import { StyleSheet, Text, View } from "react-native";

export default function ClerkAuthView() {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Open this in Expo Go.</Text>
      <Text style={styles.body}>The browser preview stays lightweight. Use the Expo Go app on your phone for the real sign-in flow.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
    padding: spacing.xl,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: spacing.sm,
    textAlign: "center",
  },
  body: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
});
