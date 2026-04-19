import { colors, radius, shadow, spacing } from "../lib/theme";
import { Ionicons } from "@expo/vector-icons";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface EmptyStateProps {
  title: string;
  body: string;
  actionLabel: string;
  onAction: () => void;
}

export function EmptyState({ title, body, actionLabel, onAction }: EmptyStateProps) {
  return (
    <Animated.View entering={FadeInDown.duration(320).springify().damping(18)} style={styles.wrap}>
      <View style={styles.badgeOuter}>
        <View style={styles.badge}>
          <Ionicons color={colors.accent} name="sparkles" size={26} />
        </View>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
      <Pressable
        onPress={onAction}
        style={({ pressed }) => [styles.button, shadow.card, pressed && styles.buttonPressed]}
      >
        <Text style={styles.buttonText}>{actionLabel}</Text>
        <Ionicons color={colors.surfaceMuted} name="arrow-forward" size={16} />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    gap: spacing.md,
    justifyContent: "center",
    paddingVertical: spacing.xxl * 2,
  },
  badgeOuter: {
    alignItems: "center",
    backgroundColor: "rgba(90,242,177,0.08)",
    borderRadius: radius.pill,
    height: 96,
    justifyContent: "center",
    marginBottom: spacing.xs,
    width: 96,
  },
  badge: {
    alignItems: "center",
    backgroundColor: colors.surfaceStrong,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 72,
    justifyContent: "center",
    width: 72,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.4,
    textAlign: "center",
  },
  body: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 300,
    textAlign: "center",
  },
  button: {
    alignItems: "center",
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm + 2,
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: colors.surfaceMuted,
    fontSize: 15,
    fontWeight: "800",
  },
});
