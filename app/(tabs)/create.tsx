import { useAppAuth } from "../../lib/auth";
import { FREE_AGENT_LIMIT } from "../../lib/api";
import { colors, radius, shadow, spacing } from "../../lib/theme";
import { useAgentStore } from "../../store/agentStore";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const examples = [
  "Help me practice spoken English",
  "Be my DSA interview coach",
  "Keep me consistent with my daily journal",
];

export default function CreateScreen() {
  const router = useRouter();
  const { creating, createAgent, error, agents, userPlan } = useAgentStore();
  const { getToken, user } = useAppAuth();
  const [topic, setTopic] = useState("");

  const trimmed = topic.trim();
  const remainingSlots = useMemo(() => FREE_AGENT_LIMIT - agents.length, [agents.length]);

  const handleCreate = async () => {
    if (!trimmed) {
      return;
    }

    if (userPlan === "free" && agents.length >= FREE_AGENT_LIMIT) {
      router.push("/paywall");
      return;
    }

    try {
      const token = await getToken();
      const agent = await createAgent(trimmed, token, user?.id);
      setTopic("");
      router.replace(`/chat/${agent._id}`);
    } catch {}
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInUp.duration(280)} style={styles.header}>
            <Text style={styles.kicker}>New agent</Text>
            <Text style={styles.title}>What should this agent do?</Text>
            <Text style={styles.body}>
              Write it the way you would say it out loud. The rest gets handled behind the scenes.
            </Text>
            {userPlan === "free" ? (
              <View style={styles.limitChip}>
                <View style={styles.limitDot} />
                <Text style={styles.limitText}>
                  {Math.max(remainingSlots, 0)} of {FREE_AGENT_LIMIT} free slots left
                </Text>
              </View>
            ) : null}
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(80).duration(300)} style={styles.inputWrap}>
            <TextInput
              autoCapitalize="sentences"
              autoFocus
              multiline
              onChangeText={setTopic}
              placeholder="Help me practice spoken English"
              placeholderTextColor={colors.textSubtle}
              selectionColor={colors.accent}
              style={styles.input}
              value={topic}
            />
            <View style={styles.inputFooter}>
              <Text style={styles.counter}>{trimmed.length} chars</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(140).duration(300)} style={styles.examplesBlock}>
            <Text style={styles.examplesLabel}>Try an example</Text>
            <View style={styles.examples}>
              {examples.map((example) => (
                <Pressable
                  key={example}
                  onPress={() => setTopic(example)}
                  style={({ pressed }) => [styles.examplePill, pressed && styles.examplePillPressed]}
                >
                  <Ionicons color={colors.accentSoft} name="flash-outline" size={13} />
                  <Text style={styles.exampleText}>{example}</Text>
                </Pressable>
              ))}
            </View>
          </Animated.View>

          {error ? (
            <View style={styles.errorBanner}>
              <Ionicons color={colors.danger} name="alert-circle-outline" size={16} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}
        </ScrollView>

        <Animated.View entering={FadeInDown.delay(180).duration(300)} style={styles.bottomBar}>
          <Pressable
            disabled={!trimmed || creating}
            onPress={handleCreate}
            style={({ pressed }) => [
              styles.button,
              shadow.floating,
              (!trimmed || creating) && styles.buttonDisabled,
              pressed && trimmed && !creating && styles.buttonPressed,
            ]}
          >
            {creating ? (
              <ActivityIndicator color={colors.surfaceMuted} />
            ) : (
              <>
                <Text style={styles.buttonText}>Create agent</Text>
                <Ionicons color={colors.surfaceMuted} name="arrow-forward" size={16} />
              </>
            )}
          </Pressable>
        </Animated.View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  container: {
    backgroundColor: colors.background,
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  scrollContent: {
    paddingBottom: spacing.xxl,
    paddingTop: spacing.md,
  },
  header: {
    gap: spacing.xs,
    marginBottom: spacing.lg,
  },
  kicker: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: {
    color: colors.text,
    fontSize: 30,
    fontWeight: "800",
    letterSpacing: -0.5,
    lineHeight: 36,
  },
  body: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 320,
  },
  limitChip: {
    alignItems: "center",
    alignSelf: "flex-start",
    backgroundColor: "rgba(255,184,77,0.08)",
    borderColor: "rgba(255,184,77,0.25)",
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    marginTop: spacing.xs,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  limitDot: {
    backgroundColor: colors.warning,
    borderRadius: radius.pill,
    height: 5,
    width: 5,
  },
  limitText: {
    color: colors.warning,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  inputWrap: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  input: {
    color: colors.text,
    fontSize: 18,
    lineHeight: 28,
    minHeight: 180,
    padding: spacing.lg,
    textAlignVertical: "top",
  },
  inputFooter: {
    alignItems: "flex-end",
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
  },
  counter: {
    color: colors.textSubtle,
    fontSize: 12,
    fontWeight: "600",
  },
  examplesBlock: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  examplesLabel: {
    color: colors.textSubtle,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  examples: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
  },
  examplePill: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 8,
  },
  examplePillPressed: {
    backgroundColor: colors.surfaceStrong,
    borderColor: colors.borderStrong,
  },
  exampleText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "600",
    maxWidth: 240,
  },
  errorBanner: {
    alignItems: "center",
    backgroundColor: "rgba(255,107,125,0.08)",
    borderColor: "rgba(255,107,125,0.25)",
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  errorText: {
    color: colors.danger,
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  bottomBar: {
    paddingBottom: spacing.md,
    paddingTop: spacing.sm,
  },
  button: {
    alignItems: "center",
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: spacing.md,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: colors.surfaceMuted,
    fontSize: 16,
    fontWeight: "800",
  },
});
