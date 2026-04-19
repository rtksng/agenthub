import { ChatBubble } from "../../components/ChatBubble";
import { useAppAuth } from "../../lib/auth";
import { apiFetch, parseApiError } from "../../lib/api";
import type { PublicAgent } from "../../lib/types";
import { colors, radius, spacing } from "../../lib/theme";
import { useChatStore } from "../../store/chatStore";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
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
import { SafeAreaView } from "react-native-safe-area-context";

const createGuestSessionId = () => `guest-${Math.random().toString(36).slice(2)}`;

export default function ShareScreen() {
  const { shareId } = useLocalSearchParams<{ shareId: string }>();
  const router = useRouter();
  const scrollRef = useRef<ScrollView>(null);
  const { isSignedIn } = useAppAuth();
  const { histories, sendMessage, streamingByConversation } = useChatStore();
  const [agent, setAgent] = useState<PublicAgent | null>(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [screenError, setScreenError] = useState<string | null>(null);

  const guestSessionId = useMemo(createGuestSessionId, []);
  const conversationKey = `share:${shareId}`;
  const conversation = histories[conversationKey] || [];
  const isStreaming = streamingByConversation[conversationKey];

  useEffect(() => {
    let isMounted = true;

    (async () => {
      try {
        setLoading(true);
        const response = await apiFetch(`/agents/share/${shareId}`, { method: "GET" });

        if (!response.ok) {
          throw new Error(await parseApiError(response));
        }

        const data = (await response.json()) as { agent: PublicAgent };

        if (isMounted) {
          setAgent(data.agent);
          setScreenError(null);
        }
      } catch (error) {
        if (isMounted) {
          setScreenError(error instanceof Error ? error.message : "Unable to load this agent.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [shareId]);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [conversation.length, conversation.at(-1)?.content]);

  const handleSend = async () => {
    const message = draft.trim();
    if (!message || isStreaming) {
      return;
    }

    setDraft("");

    await sendMessage({
      conversationKey,
      guestSessionId,
      message,
      shareId,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: "padding", android: undefined })}
        style={styles.container}
      >
        <View style={styles.header}>
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Ionicons color={colors.text} name="chevron-back" size={20} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text numberOfLines={1} style={styles.title}>
              {agent?.name || "Shared agent"}
            </Text>
            <Text numberOfLines={2} style={styles.subtitle}>
              {agent?.topic || "Try one conversation, then save your own copy."}
            </Text>
          </View>
        </View>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator color={colors.accent} />
          </View>
        ) : screenError ? (
          <View style={styles.centered}>
            <Text style={styles.error}>{screenError}</Text>
          </View>
        ) : (
          <ScrollView
            contentContainerStyle={styles.messages}
            keyboardShouldPersistTaps="handled"
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.banner}>
              <Text style={styles.bannerTitle}>Try it once for free.</Text>
              <Text style={styles.bannerBody}>
                {isSignedIn ? "You can keep the conversation going from your account." : "Sign in to save your own version after the preview."}
              </Text>
            </View>

            {conversation.map((message) => (
              <ChatBubble key={message._id || `${message.role}-${message.createdAt}`} message={message} />
            ))}
          </ScrollView>
        )}

        <View style={styles.composer}>
          <TextInput
            editable={!loading && !isStreaming}
            multiline
            onChangeText={setDraft}
            placeholder="Send a message"
            placeholderTextColor={colors.textMuted}
            selectionColor={colors.accent}
            style={styles.input}
            value={draft}
          />
          <Pressable
            disabled={!draft.trim() || isStreaming || loading}
            onPress={handleSend}
            style={[styles.sendButton, (!draft.trim() || isStreaming || loading) && styles.sendButtonDisabled]}
          >
            <Ionicons color={colors.surfaceMuted} name="arrow-up" size={20} />
          </Pressable>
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
    paddingTop: spacing.sm,
  },
  backButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceStrong,
    borderRadius: radius.pill,
    height: 36,
    justifyContent: "center",
    width: 36,
  },
  headerCopy: {
    flex: 1,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 13,
    marginTop: 2,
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
  banner: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.lg,
    padding: spacing.lg,
  },
  bannerTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  bannerBody: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20,
  },
  error: {
    color: colors.danger,
    fontSize: 15,
    textAlign: "center",
  },
  composer: {
    alignItems: "flex-end",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
    padding: spacing.sm,
  },
  input: {
    color: colors.text,
    flex: 1,
    fontSize: 16,
    lineHeight: 22,
    maxHeight: 120,
    minHeight: 44,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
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
    opacity: 0.5,
  },
});
