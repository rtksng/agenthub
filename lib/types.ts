export type UserPlan = "free" | "pro";

export interface Agent {
  _id: string;
  name: string;
  topic: string;
  systemPrompt: string;
  shareId: string;
  createdAt: string;
  createdBy: string;
}

export interface PublicAgent {
  _id: string;
  name: string;
  topic: string;
  shareId: string;
}

export interface Message {
  _id?: string;
  agentId?: string;
  userId?: string;
  role: "user" | "assistant";
  content: string;
  createdAt?: string;
  pending?: boolean;
}
