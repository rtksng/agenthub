import type { Agent } from "../lib/types";
import { colors, radius, shadow, spacing } from "../lib/theme";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { Pressable, StyleSheet, Text, View } from "react-native";

interface AgentCardProps {
  agent: Agent;
  index: number;
  onPress: () => void;
  onShare: () => void;
  onDelete: () => void;
}

export function AgentCard({ agent, index, onPress, onShare, onDelete }: AgentCardProps) {
  const pressScale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 45).duration(260).springify().damping(16)}
      style={[styles.card, shadow.card, animatedStyle]}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => (pressScale.value = withSpring(0.98, { damping: 18, stiffness: 240 }))}
        onPressOut={() => (pressScale.value = withSpring(1, { damping: 18, stiffness: 240 }))}
        style={styles.copy}
      >
        <View style={styles.nameRow}>
          <View style={styles.dot} />
          <Text numberOfLines={1} style={styles.name}>
            {agent.name}
          </Text>
        </View>
        <Text numberOfLines={2} style={styles.topic}>
          {agent.topic}
        </Text>
      </Pressable>

      <View style={styles.actions}>
        <Pressable hitSlop={12} onPress={onShare} style={styles.actionButton}>
          <Ionicons color={colors.accentSoft} name="share-outline" size={18} />
        </Pressable>
        <Pressable hitSlop={12} onPress={onDelete} style={styles.actionButton}>
          <Ionicons color={colors.danger} name="trash-outline" size={18} />
        </Pressable>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg,
  },
  copy: {
    flex: 1,
    gap: 6,
  },
  nameRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    height: 7,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    width: 7,
  },
  name: {
    color: colors.text,
    flex: 1,
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  topic: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  actions: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xs,
  },
  actionButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceStrong,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
});
