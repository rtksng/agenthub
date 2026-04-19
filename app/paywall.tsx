import { useAppAuth } from "../lib/auth";
import { colors, radius, shadow, spacing } from "../lib/theme";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const features = [
  { icon: "infinite-outline", label: "Unlimited agents" },
  { icon: "time-outline", label: "Longer shared sessions" },
  { icon: "flash-outline", label: "Priority response speed" },
] as const;

export default function PaywallScreen() {
  const router = useRouter();
  const { isLoaded, isSignedIn } = useAppAuth();

  if (!isLoaded) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <Animated.View entering={FadeInUp.duration(260)} style={styles.copy}>
        <View style={styles.kickerRow}>
          <Ionicons color={colors.accentAlt} name="diamond" size={14} />
          <Text style={styles.kicker}>Upgrade</Text>
        </View>
        <Text style={styles.title}>You've used all 3 free agent slots.</Text>
        <Text style={styles.body}>Keep building as many focused agents as you want with Pro.</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(260)} style={[styles.featureList, shadow.card]}>
        {features.map((feature, index) => (
          <View
            key={feature.label}
            style={[styles.featureRow, index !== features.length - 1 && styles.featureDivider]}
          >
            <View style={styles.featureIcon}>
              <Ionicons color={colors.accent} name={feature.icon} size={18} />
            </View>
            <Text style={styles.featureText}>{feature.label}</Text>
          </View>
        ))}
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(260)} style={styles.actions}>
        <Pressable
          style={({ pressed }) => [styles.primaryButton, shadow.floating, pressed && styles.primaryPressed]}
        >
          <Text style={styles.primaryButtonText}>Start AgentHub Pro</Text>
          <Ionicons color={colors.text} name="arrow-forward" size={16} />
        </Pressable>

        <Pressable
          onPress={goBack}
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryPressed]}
        >
          <Text style={styles.secondaryButtonText}>Maybe later</Text>
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  copy: {
    gap: spacing.sm,
  },
  kickerRow: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,132,106,0.10)",
    borderColor: "rgba(255,132,106,0.25)",
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  kicker: {
    color: colors.accentAlt,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 38,
  },
  body: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 320,
  },
  featureList: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  featureRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    paddingVertical: spacing.md,
  },
  featureDivider: {
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  featureIcon: {
    alignItems: "center",
    backgroundColor: "rgba(90,242,177,0.10)",
    borderRadius: radius.pill,
    height: 34,
    justifyContent: "center",
    width: 34,
  },
  featureText: {
    color: colors.text,
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
  },
  actions: {
    gap: spacing.xs,
    marginTop: "auto",
    paddingBottom: spacing.lg,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.accentAlt,
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: spacing.md,
  },
  primaryPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  primaryButtonText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "800",
  },
  secondaryButton: {
    alignItems: "center",
    paddingVertical: spacing.md,
  },
  secondaryPressed: {
    opacity: 0.6,
  },
  secondaryButtonText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: "700",
  },
});
