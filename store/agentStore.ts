import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { apiFetch, parseApiError } from "../lib/api";
import type { Agent, UserPlan } from "../lib/types";

interface AgentStore {
  agents: Agent[];
  loading: boolean;
  creating: boolean;
  hasFetched: boolean;
  error: string | null;
  onboardingCompleted: boolean;
  userPlan: UserPlan;
  fetchAgents: (token?: string | null, demoUserId?: string | null) => Promise<void>;
  createAgent: (
    topic: string,
    token?: string | null,
    demoUserId?: string | null,
  ) => Promise<Agent>;
  createDefaultAgents: (
    topics: string[],
    token?: string | null,
    demoUserId?: string | null,
  ) => Promise<Agent[]>;
  deleteAgent: (agentId: string, token?: string | null, demoUserId?: string | null) => Promise<void>;
  setOnboardingCompleted: (completed: boolean) => void;
  setUserPlan: (plan: UserPlan) => void;
}

export const useAgentStore = create<AgentStore>()(
  persist(
    (set) => ({
      agents: [],
      loading: false,
      creating: false,
      hasFetched: false,
      error: null,
      onboardingCompleted: false,
      userPlan: "free",
      setOnboardingCompleted: (completed) => set({ onboardingCompleted: completed }),
      setUserPlan: (plan) => set({ userPlan: plan }),
      fetchAgents: async (token, demoUserId) => {
        set({ loading: true, error: null });

        try {
          const response = await apiFetch("/agents", {
            method: "GET",
            token,
            demoUserId,
          });

          if (!response.ok) {
            throw new Error(await parseApiError(response));
          }

          const data = (await response.json()) as { agents: Agent[]; plan?: UserPlan };

          set({
            agents: data.agents,
            error: null,
            hasFetched: true,
            loading: false,
            userPlan: data.plan || "free",
          });
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : "Unable to load agents.",
            hasFetched: true,
            loading: false,
          });
        }
      },
      createAgent: async (topic, token, demoUserId) => {
        set({ creating: true, error: null });

        try {
          const response = await apiFetch("/agents", {
            method: "POST",
            token,
            demoUserId,
            body: JSON.stringify({ topic }),
          });

          if (!response.ok) {
            throw new Error(await parseApiError(response));
          }

          const data = (await response.json()) as { agent: Agent; plan?: UserPlan };

          set((state) => ({
            agents: [data.agent, ...state.agents],
            creating: false,
            error: null,
            userPlan: data.plan || state.userPlan,
          }));

          return data.agent;
        } catch (error) {
          const message = error instanceof Error ? error.message : "Unable to create the agent.";
          set({ creating: false, error: message });
          throw new Error(message);
        }
      },
      createDefaultAgents: async (topics, token, demoUserId) => {
        const created: Agent[] = [];

        for (const topic of topics) {
          const agent = await useAgentStore.getState().createAgent(topic, token, demoUserId);
          created.push(agent);
        }

        return created;
      },
      deleteAgent: async (agentId, token, demoUserId) => {
        const response = await apiFetch(`/agents/${agentId}`, {
          method: "DELETE",
          token,
          demoUserId,
        });

        if (!response.ok) {
          throw new Error(await parseApiError(response));
        }

        set((state) => ({
          agents: state.agents.filter((agent) => agent._id !== agentId),
        }));
      },
    }),
    {
      name: "agenthub-agent-store",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        onboardingCompleted: state.onboardingCompleted,
      }),
    },
  ),
);
