import { AgentCard } from "../../components/AgentCard";
import { EmptyState } from "../../components/EmptyState";
import { useAppAuth } from "../../lib/auth";
import { buildShareUrl, FREE_AGENT_LIMIT } from "../../lib/api";
import { colors, radius, shadow, spacing } from "../../lib/theme";
import { useAgentStore } from "../../store/agentStore";
import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { useEffect, useMemo } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Share,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeInDown, FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const router = useRouter();
  const { getToken, isDemo, signOut, user } = useAppAuth();
  const {
    agents,
    deleteAgent,
    error,
    fetchAgents,
    hasFetched,
    loading,
    onboardingCompleted,
    userPlan,
  } = useAgentStore();

  const subtitle = useMemo(() => {
    if (isDemo) {
      return "Demo account";
    }

    return user?.email || "Welcome back";
  }, [isDemo, user?.email]);

  const firstName = useMemo(() => {
    const name = user?.fullName?.split(" ")[0];
    return name || "there";
  }, [user?.fullName]);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      const token = await getToken();
      if (!isMounted) {
        return;
      }

      await fetchAgents(token, user?.id);
    })();

    return () => {
      isMounted = false;
    };
  }, [fetchAgents, getToken, user?.id]);

  useEffect(() => {
    if (hasFetched && !loading && agents.length === 0 && !onboardingCompleted) {
      router.replace("/onboarding");
    }
  }, [agents.length, hasFetched, loading, onboardingCompleted, router]);

  const handleShare = async (shareId: string) => {
    const shareUrl = buildShareUrl(shareId);
    await Share.share({
      message: shareUrl,
      url: shareUrl,
    });
    await Clipboard.setStringAsync(shareUrl);
  };

  const handleDelete = (agentId: string) => {
    Alert.alert("Delete agent?", "This removes the agent and its conversation history.", [
      { style: "cancel", text: "Keep it" },
      {
        style: "destructive",
        text: "Delete",
        onPress: async () => {
          const token = await getToken();
          await deleteAgent(agentId, token, user?.id);
        },
      },
    ]);
  };

  const remaining = Math.max(0, FREE_AGENT_LIMIT - agents.length);

  return (
    <SafeAreaView edges={["top"]} style={styles.container}>
      <Animated.View entering={FadeInUp.duration(280)} style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.kicker}>Hello {firstName}</Text>
          <Text style={styles.title}>Your agents</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        <Pressable hitSlop={10} onPress={signOut} style={styles.signOutButton}>
          <Ionicons color={colors.textMuted} name="log-out-outline" size={18} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(300)} style={styles.metaRow}>
        {userPlan === "free" ? (
          <View style={styles.planChip}>
            <View style={styles.planDot} />
            <Text style={styles.planText}>{remaining} of {FREE_AGENT_LIMIT} free slots</Text>
          </View>
        ) : (
          <View style={styles.planChipPro}>
            <Ionicons color={colors.accent} name="diamond" size={12} />
            <Text style={styles.planTextPro}>Pro</Text>
          </View>
        )}

        <Pressable
          onPress={() => router.push("/create")}
          style={({ pressed }) => [styles.primaryAction, shadow.floating, pressed && styles.primaryPressed]}
        >
          <Ionicons color={colors.surfaceMuted} name="add" size={18} />
          <Text style={styles.primaryActionText}>New agent</Text>
        </Pressable>
      </Animated.View>

      {loading && !hasFetched ? (
        <View style={styles.centered}>
          <ActivityIndicator color={colors.accent} />
        </View>
      ) : agents.length === 0 ? (
        <EmptyState
          actionLabel="Create your first agent"
          body={error || "Start with one short sentence and shape the rest in chat."}
          onAction={() => router.push("/create")}
          title="Nothing here yet"
        />
      ) : (
        <FlatList
          contentContainerStyle={styles.list}
          data={agents}
          keyExtractor={(item) => item._id}
          renderItem={({ index, item }) => (
            <AgentCard
              agent={item}
              index={index}
              onDelete={() => handleDelete(item._id)}
              onPress={() => router.push(`/chat/${item._id}`)}
              onShare={() => handleShare(item.shareId)}
            />
          )}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
    paddingHorizontal: spacing.lg,
  },
  header: {
    alignItems: "flex-start",
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: spacing.md,
    marginTop: spacing.sm,
  },
  headerCopy: {
    flex: 1,
    gap: 4,
  },
  kicker: {
    color: colors.textSubtle,
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },
  title: {
    color: colors.text,
    fontSize: 32,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 14,
    marginTop: 2,
  },
  signOutButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  metaRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between",
    marginBottom: spacing.lg,
  },
  planChip: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  planDot: {
    backgroundColor: colors.warning,
    borderRadius: radius.pill,
    height: 6,
    width: 6,
  },
  planText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  planChipPro: {
    alignItems: "center",
    backgroundColor: "rgba(90,242,177,0.10)",
    borderColor: "rgba(90,242,177,0.25)",
    borderRadius: radius.pill,
    borderWidth: 1,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  planTextPro: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  primaryAction: {
    alignItems: "center",
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: 6,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
  },
  primaryPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  primaryActionText: {
    color: colors.surfaceMuted,
    fontSize: 14,
    fontWeight: "800",
  },
  centered: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  list: {
    gap: spacing.md,
    paddingBottom: 120,
    paddingTop: spacing.xs,
  },
});
