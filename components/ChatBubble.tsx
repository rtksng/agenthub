import type { Message } from "../lib/types";
import { colors, radius, spacing } from "../lib/theme";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { StyleSheet, Text, View } from "react-native";

interface ChatBubbleProps {
  message: Message;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === "user";

  return (
    <Animated.View
      entering={FadeInDown.duration(220).springify().damping(18)}
      style={[styles.row, isUser && styles.rowUser]}
    >
      {!isUser ? (
        <Animated.View entering={FadeIn.duration(200)} style={styles.avatar}>
          <View style={styles.avatarDot} />
        </Animated.View>
      ) : null}
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.assistantBubble]}>
        <Text style={[styles.text, isUser && styles.userText]}>
          {message.content || (message.pending ? "Thinking…" : "")}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  rowUser: {
    justifyContent: "flex-end",
  },
  avatar: {
    alignItems: "center",
    backgroundColor: colors.surfaceStrong,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 28,
    justifyContent: "center",
    marginTop: 4,
    width: 28,
  },
  avatarDot: {
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    height: 8,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
    width: 8,
  },
  bubble: {
    borderRadius: radius.lg,
    maxWidth: "82%",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
  },
  assistantBubble: {
    backgroundColor: colors.surface,
    borderBottomLeftRadius: 6,
    borderColor: colors.border,
    borderWidth: 1,
  },
  userBubble: {
    backgroundColor: colors.accent,
    borderBottomRightRadius: 6,
  },
  text: {
    color: colors.text,
    fontSize: 15.5,
    lineHeight: 23,
  },
  userText: {
    color: colors.surfaceMuted,
    fontWeight: "600",
  },
});
