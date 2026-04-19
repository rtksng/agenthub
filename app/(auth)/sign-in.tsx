import ClerkAuthView from "../../components/ClerkAuthView";
import { CLERK_ENABLED, useAppAuth } from "../../lib/auth";
import { colors, radius, spacing } from "../../lib/theme";
import { Link } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from "react-native";

export default function SignInScreen() {
  const { isLoaded, signInDemo } = useAppAuth();
  const showWebClerkNote = CLERK_ENABLED && Platform.OS === "web";

  if (!isLoaded) {
    return (
      <SafeAreaView style={styles.loadingWrap}>
        <ActivityIndicator color={colors.accent} />
      </SafeAreaView>
    );
  }

  if (CLERK_ENABLED) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.kicker}>AgentHub</Text>
          <Text style={styles.title}>Build an agent in one sentence.</Text>
          <Text style={styles.body}>Say what you need help with. Then just talk.</Text>
        </View>
        <View style={styles.authCard}>
          <ClerkAuthView />
        </View>
        {showWebClerkNote ? (
          <Text style={styles.link}>Open this project in Expo Go to use the mobile sign-in screen.</Text>
        ) : null}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.kicker}>AgentHub</Text>
        <Text style={styles.title}>Build an agent in one sentence.</Text>
        <Text style={styles.body}>
          Clerk is optional in local development. You can step into the app right now with a demo account.
        </Text>
      </View>

      <Pressable onPress={signInDemo} style={styles.demoButton}>
        <Text style={styles.demoButtonText}>Continue in demo mode</Text>
      </Pressable>

      <Link href="/(auth)/sign-up" style={styles.link}>
        See the auth route
      </Link>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    alignItems: "center",
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: "center",
  },
  container: {
    backgroundColor: colors.background,
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.xxl,
  },
  kicker: {
    color: colors.accent,
    fontSize: 15,
    fontWeight: "700",
    textTransform: "uppercase",
  },
  title: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "800",
    lineHeight: 40,
  },
  body: {
    color: colors.textMuted,
    fontSize: 16,
    lineHeight: 24,
    maxWidth: 320,
  },
  authCard: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flex: 1,
    overflow: "hidden",
  },
  demoButton: {
    alignItems: "center",
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  demoButtonText: {
    color: colors.surfaceMuted,
    fontSize: 16,
    fontWeight: "800",
  },
  link: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: spacing.lg,
    textAlign: "center",
  },
});
