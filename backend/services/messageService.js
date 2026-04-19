import { nanoid } from "nanoid";
import Message from "../models/Message.js";
import { isDatabaseReady, memoryStore } from "./memoryStore.js";

function serializeMessage(message) {
  if (!message) {
    return null;
  }

  const raw = typeof message.toObject === "function" ? message.toObject() : message;

  return {
    _id: String(raw._id),
    agentId: String(raw.agentId),
    userId: raw.userId,
    role: raw.role,
    content: raw.content,
    createdAt: raw.createdAt instanceof Date ? raw.createdAt.toISOString() : raw.createdAt,
  };
}

export async function listMessagesByAgentId(agentId, { limit = 50, userId } = {}) {
  if (isDatabaseReady()) {
    const query = { agentId };
    if (userId) {
      query.userId = userId;
    }

    const messages = await Message.find(query).sort({ createdAt: -1 }).limit(limit).lean();
    return messages.reverse().map(serializeMessage);
  }

  return [...memoryStore.messages.values()]
    .filter((message) => String(message.agentId) === String(agentId))
    .filter((message) => (userId ? message.userId === userId : true))
    .sort((left, right) => new Date(left.createdAt).getTime() - new Date(right.createdAt).getTime())
    .slice(-limit)
    .map(serializeMessage);
}

export async function createMessageRecord({ agentId, userId, role, content }) {
  if (isDatabaseReady()) {
    const message = await Message.create({ agentId, userId, role, content });
    return serializeMessage(message);
  }

  const record = {
    _id: nanoid(24),
    agentId: String(agentId),
    userId,
    role,
    content,
    createdAt: new Date().toISOString(),
  };

  memoryStore.messages.set(record._id, record);
  return serializeMessage(record);
}

export async function countUserMessages(agentId, userId) {
  if (isDatabaseReady()) {
    return Message.countDocuments({ agentId, role: "user", userId });
  }

  return [...memoryStore.messages.values()].filter(
    (message) =>
      String(message.agentId) === String(agentId) &&
      message.userId === userId &&
      message.role === "user",
  ).length;
}
