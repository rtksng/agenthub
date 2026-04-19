import { defaultAgents } from "../constants/defaultAgents";
import { useAppAuth } from "../lib/auth";
import { colors, radius, shadow, spacing } from "../lib/theme";
import { useAgentStore } from "../store/agentStore";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useRouter } from "expo-router";
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function OnboardingScreen() {
  const router = useRouter();
  const { creating, createDefaultAgents, setOnboardingCompleted } = useAgentStore();
  const { getToken, isLoaded, isSignedIn, user } = useAppAuth();

  if (!isLoaded) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  const handleCreateDefaults = async () => {
    const token = await getToken();
    await createDefaultAgents(
      defaultAgents.map((agent) => agent.prompt),
      token,
      user?.id,
    );
    setOnboardingCompleted(true);
    router.replace("/");
  };

  const handleSkip = () => {
    setOnboardingCompleted(true);
    router.replace("/");
  };

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Animated.View entering={FadeInUp.duration(280)} style={styles.header}>
          <Text style={styles.kicker}>Start here</Text>
          <Text style={styles.title}>Three ready-made agents to get you moving.</Text>
          <Text style={styles.body}>Use all of them, tweak them later, or skip and make your own.</Text>
        </Animated.View>

        <View style={styles.list}>
          {defaultAgents.map((agent, index) => (
            <Animated.View
              entering={FadeInDown.delay(80 + index * 60).duration(280).springify().damping(18)}
              key={agent.title}
              style={[styles.card, shadow.card]}
            >
              <Image source={{ uri: agent.image }} style={styles.image} />
              <View style={styles.cardOverlay} />
              <View style={styles.cardCopy}>
                <Text style={styles.cardTitle}>{agent.title}</Text>
                <Text style={styles.cardBody}>{agent.blurb}</Text>
              </View>
            </Animated.View>
          ))}
        </View>

        <Animated.View entering={FadeInDown.delay(280).duration(280)} style={styles.actions}>
          <Pressable
            disabled={creating}
            onPress={handleCreateDefaults}
            style={({ pressed }) => [
              styles.primaryButton,
              shadow.floating,
              creating && styles.primaryButtonDisabled,
              pressed && !creating && styles.primaryButtonPressed,
            ]}
          >
            <Text style={styles.primaryButtonText}>
              {creating ? "Creating your agents…" : "Add all 3"}
            </Text>
            {!creating ? <Ionicons color={colors.surfaceMuted} name="arrow-forward" size={16} /> : null}
          </Pressable>

          <Pressable onPress={handleSkip} style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryPressed]}>
            <Text style={styles.secondaryButtonText}>Skip for now</Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: colors.background,
    flex: 1,
  },
  container: {
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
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
  list: {
    gap: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  image: {
    height: 160,
    width: "100%",
  },
  cardOverlay: {
    backgroundColor: "rgba(7,10,16,0.25)",
    height: 160,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  cardCopy: {
    gap: 6,
    padding: spacing.lg,
  },
  cardTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  cardBody: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 21,
  },
  actions: {
    gap: spacing.xs,
    marginTop: spacing.xl,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingVertical: spacing.md,
  },
  primaryButtonDisabled: {
    opacity: 0.7,
  },
  primaryButtonPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.98 }],
  },
  primaryButtonText: {
    color: colors.surfaceMuted,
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
