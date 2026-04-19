import { create } from "zustand";
import { apiFetch, parseApiError } from "../lib/api";
import type { Message } from "../lib/types";

interface SendMessageParams {
  conversationKey: string;
  message: string;
  agentId?: string;
  shareId?: string;
  token?: string | null;
  demoUserId?: string | null;
  guestSessionId?: string;
}

interface ChatStore {
  histories: Record<string, Message[]>;
  loadingByConversation: Record<string, boolean>;
  streamingByConversation: Record<string, boolean>;
  errorByConversation: Record<string, string | null>;
  loadHistory: (agentId: string, token?: string | null, demoUserId?: string | null) => Promise<void>;
  resetConversation: (conversationKey: string) => void;
  sendMessage: (params: SendMessageParams) => Promise<void>;
}

const createClientId = () => Math.random().toString(36).slice(2);

export const useChatStore = create<ChatStore>((set, get) => ({
  histories: {},
  loadingByConversation: {},
  streamingByConversation: {},
  errorByConversation: {},
  loadHistory: async (agentId, token, demoUserId) => {
    set((state) => ({
      loadingByConversation: { ...state.loadingByConversation, [agentId]: true },
      errorByConversation: { ...state.errorByConversation, [agentId]: null },
    }));

    try {
      const response = await apiFetch(`/chat/${agentId}`, {
        method: "GET",
        token,
        demoUserId,
      });

      if (!response.ok) {
        throw new Error(await parseApiError(response));
      }

      const data = (await response.json()) as { messages: Message[] };

      set((state) => ({
        histories: {
          ...state.histories,
          [agentId]: data.messages,
        },
        loadingByConversation: { ...state.loadingByConversation, [agentId]: false },
      }));
    } catch (error) {
      set((state) => ({
        loadingByConversation: { ...state.loadingByConversation, [agentId]: false },
        errorByConversation: {
          ...state.errorByConversation,
          [agentId]: error instanceof Error ? error.message : "Unable to load the conversation.",
        },
      }));
    }
  },
  resetConversation: (conversationKey) =>
    set((state) => ({
      histories: {
        ...state.histories,
        [conversationKey]: [],
      },
      errorByConversation: {
        ...state.errorByConversation,
        [conversationKey]: null,
      },
    })),
  sendMessage: async ({
    conversationKey,
    message,
    agentId,
    shareId,
    token,
    demoUserId,
    guestSessionId,
  }) => {
    const userMessageId = `user-${createClientId()}`;
    const assistantMessageId = `assistant-${createClientId()}`;

    set((state) => {
      const existing = state.histories[conversationKey] || [];

      return {
        histories: {
          ...state.histories,
          [conversationKey]: [
            ...existing,
            {
              _id: userMessageId,
              role: "user",
              content: message,
              createdAt: new Date().toISOString(),
            },
            {
              _id: assistantMessageId,
              role: "assistant",
              content: "",
              pending: true,
              createdAt: new Date().toISOString(),
            },
          ],
        },
        errorByConversation: {
          ...state.errorByConversation,
          [conversationKey]: null,
        },
        streamingByConversation: {
          ...state.streamingByConversation,
          [conversationKey]: true,
        },
      };
    });

    try {
      const response = await apiFetch("/chat", {
        method: "POST",
        token,
        demoUserId,
        body: JSON.stringify({
          agentId,
          shareId,
          message,
          guestSessionId,
        }),
      });

      if (!response.ok) {
        throw new Error(await parseApiError(response));
      }

      if (!response.body || typeof response.body.getReader !== "function") {
        const fullText = await response.text();
        set((state) => ({
          histories: {
            ...state.histories,
            [conversationKey]: (state.histories[conversationKey] || []).map((entry) =>
              entry._id === assistantMessageId
                ? {
                    ...entry,
                    content: fullText,
                    pending: false,
                  }
                : entry,
            ),
          },
          streamingByConversation: {
            ...state.streamingByConversation,
            [conversationKey]: false,
          },
        }));
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let assistantText = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        assistantText += decoder.decode(value, { stream: true });

        set((state) => ({
          histories: {
            ...state.histories,
            [conversationKey]: (state.histories[conversationKey] || []).map((entry) =>
              entry._id === assistantMessageId
                ? {
                    ...entry,
                    content: assistantText,
                    pending: true,
                  }
                : entry,
            ),
          },
        }));
      }

      set((state) => ({
        histories: {
          ...state.histories,
          [conversationKey]: (state.histories[conversationKey] || []).map((entry) =>
            entry._id === assistantMessageId
              ? {
                  ...entry,
                  content: assistantText.trim(),
                  pending: false,
                }
              : entry,
          ),
        },
        streamingByConversation: {
          ...state.streamingByConversation,
          [conversationKey]: false,
        },
      }));
    } catch (error) {
      const messageText = error instanceof Error ? error.message : "Unable to send the message.";

      set((state) => ({
        histories: {
          ...state.histories,
          [conversationKey]: (state.histories[conversationKey] || []).map((entry) =>
            entry._id === assistantMessageId
              ? {
                  ...entry,
                  content: messageText,
                  pending: false,
                }
              : entry,
          ),
        },
        errorByConversation: {
          ...state.errorByConversation,
          [conversationKey]: messageText,
        },
        streamingByConversation: {
          ...state.streamingByConversation,
          [conversationKey]: false,
        },
      }));
    }
  },
}));
