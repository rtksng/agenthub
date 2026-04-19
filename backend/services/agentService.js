import { nanoid } from "nanoid";
import Agent from "../models/Agent.js";
import { isDatabaseReady, memoryStore } from "./memoryStore.js";

function serializeAgent(agent) {
  if (!agent) {
    return null;
  }

  const raw = typeof agent.toObject === "function" ? agent.toObject() : agent;

  return {
    _id: String(raw._id),
    name: raw.name,
    topic: raw.topic,
    systemPrompt: raw.systemPrompt,
    createdBy: raw.createdBy,
    shareId: raw.shareId,
    createdAt: raw.createdAt instanceof Date ? raw.createdAt.toISOString() : raw.createdAt,
  };
}

export async function listAgentsByUser(userId) {
  if (isDatabaseReady()) {
    const agents = await Agent.find({ createdBy: userId }).sort({ createdAt: -1 }).lean();
    return agents.map(serializeAgent);
  }

  return [...memoryStore.agents.values()]
    .filter((agent) => agent.createdBy === userId)
    .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
    .map(serializeAgent);
}

export async function countAgentsByUser(userId) {
  if (isDatabaseReady()) {
    return Agent.countDocuments({ createdBy: userId });
  }

  return [...memoryStore.agents.values()].filter((agent) => agent.createdBy === userId).length;
}

export async function getAgentById(agentId) {
  if (isDatabaseReady()) {
    const agent = await Agent.findById(agentId).lean();
    return serializeAgent(agent);
  }

  return serializeAgent(memoryStore.agents.get(String(agentId)));
}

export async function getAgentByShareId(shareId) {
  if (isDatabaseReady()) {
    const agent = await Agent.findOne({ shareId }).lean();
    return serializeAgent(agent);
  }

  const match = [...memoryStore.agents.values()].find((agent) => agent.shareId === shareId);
  return serializeAgent(match);
}

export async function createAgentRecord({ name, topic, systemPrompt, createdBy }) {
  const shareId = nanoid(10);

  if (isDatabaseReady()) {
    const agent = await Agent.create({
      name,
      topic,
      systemPrompt,
      createdBy,
      shareId,
    });

    return serializeAgent(agent);
  }

  const agent = {
    _id: nanoid(24),
    name,
    topic,
    systemPrompt,
    createdBy,
    shareId,
    createdAt: new Date().toISOString(),
  };

  memoryStore.agents.set(agent._id, agent);
  return serializeAgent(agent);
}

export async function deleteAgentRecord(agentId) {
  if (isDatabaseReady()) {
    await Agent.findByIdAndDelete(agentId);
    return;
  }

  memoryStore.agents.delete(String(agentId));

  for (const [messageId, message] of memoryStore.messages.entries()) {
    if (String(message.agentId) === String(agentId)) {
      memoryStore.messages.delete(messageId);
    }
  }
}
