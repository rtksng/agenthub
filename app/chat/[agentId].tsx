import { ChatBubble } from "../../components/ChatBubble";
import { useAppAuth } from "../../lib/auth";
import { colors, radius, shadow, spacing } from "../../lib/theme";
import { useAgentStore } from "../../store/agentStore";
import { useChatStore } from "../../store/chatStore";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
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
import Animated, { FadeInUp } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ChatScreen() {
  const { agentId } = useLocalSearchParams<{ agentId: string }>();
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const { getToken, isLoaded, isSignedIn, user } = useAppAuth();
  const { agents, fetchAgents } = useAgentStore();
  const { errorByConversation, histories, loadHistory, loadingByConversation, sendMessage, streamingByConversation } =
    useChatStore();
  const [draft, setDraft] = useState("");

  const conversation = histories[agentId] || [];
  const isLoading = loadingByConversation[agentId];
  const isStreaming = streamingByConversation[agentId];
  const agent = useMemo(() => agents.find((entry) => entry._id === agentId), [agentId, agents]);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return;
    }

    (async () => {
      const token = await getToken();

      if (!agent) {
        await fetchAgents(token, user?.id);
      }

      await loadHistory(agentId, token, user?.id);
    })();
  }, [agent, agentId, fetchAgents, getToken, isLoaded, isSignedIn, loadHistory, user?.id]);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [conversation.length, conversation.at(-1)?.content]);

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

  const handleSend = async () => {
    const message = draft.trim();
    if (!message || isStreaming) {
      return;
    }

    const token = await getToken();
    setDraft("");

    await sendMessage({
      conversationKey: agentId,
      agentId,
      message,
      token,
      demoUserId: user?.id,
    });
  };

  const canSend = Boolean(draft.trim()) && !isStreaming;

  return (
    <SafeAreaView edges={["top"]} style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.container}
      >
        <Animated.View entering={FadeInUp.duration(240)} style={styles.header}>
          <Pressable hitSlop={10} onPress={goBack} style={styles.backButton}>
            <Ionicons color={colors.text} name="chevron-back" size={20} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text numberOfLines={1} style={styles.title}>
              {agent?.name || "Agent"}
            </Text>
            <View style={styles.subtitleRow}>
              <View style={[styles.statusDot, isStreaming && styles.statusDotActive]} />
              <Text numberOfLines={1} style={styles.subtitle}>
                {isStreaming ? "Typing…" : agent?.topic || "Loading"}
              </Text>
            </View>
          </View>
        </Animated.View>

        {isLoading && conversation.length === 0 ? (
          <View style={styles.centered}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.messages}
            keyboardShouldPersistTaps="handled"
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
          >
            {conversation.map((message) => (
              <ChatBubble key={message._id || `${message.role}-${message.createdAt}`} message={message} />
            ))}
            {errorByConversation[agentId] ? <Text style={styles.error}>{errorByConversation[agentId]}</Text> : null}
          </ScrollView>
        )}

        <View style={styles.composerWrap}>
          <View style={styles.composer}>
            <TextInput
              editable={!isStreaming}
              multiline
              onChangeText={setDraft}
              placeholder="Send a message"
              placeholderTextColor={colors.textSubtle}
              selectionColor={colors.accent}
              style={styles.input}
              value={draft}
            />
            <Pressable
              disabled={!canSend}
              onPress={handleSend}
              style={({ pressed }) => [
                styles.sendButton,
                canSend && shadow.card,
                !canSend && styles.sendButtonDisabled,
                pressed && canSend && styles.sendButtonPressed,
              ]}
            >
              <Ionicons color={colors.surfaceMuted} name="arrow-up" size={18} />
            </Pressable>
          </View>
        </View>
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
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
    paddingTop: spacing.xs,
  },
  backButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: 1,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  headerCopy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  subtitleRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    marginTop: 2,
  },
  statusDot: {
    backgroundColor: colors.textSubtle,
    borderRadius: radius.pill,
    height: 6,
    width: 6,
  },
  statusDotActive: {
    backgroundColor: colors.accent,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 4,
  },
  subtitle: {
    color: colors.textMuted,
    flex: 1,
    fontSize: 13,
  },
  centered: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  messages: {
    flexGrow: 1,
    paddingBottom: spacing.lg,
    paddingTop: spacing.sm,
  },
  error: {
    color: colors.danger,
    marginTop: spacing.sm,
    textAlign: "center",
  },
  composerWrap: {
    paddingBottom: spacing.sm,
    paddingTop: spacing.xs,
  },
  composer: {
    alignItems: "flex-end",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.xs,
    padding: 6,
  },
  input: {
    color: colors.text,
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    maxHeight: 120,
    minHeight: 40,
    paddingHorizontal: spacing.sm + 2,
    paddingTop: 9,
    textAlignVertical: "top",
  },
  sendButton: {
    alignItems: "center",
    backgroundColor: colors.accent,
    borderRadius: radius.pill,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  sendButtonDisabled: {
    backgroundColor: colors.surfaceStrong,
    opacity: 0.6,
  },
  sendButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.96 }],
  },
});
