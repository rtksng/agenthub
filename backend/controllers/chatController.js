import { getAgentById, getAgentByShareId } from "../services/agentService.js";
import { listMessagesByAgentId, createMessageRecord, countUserMessages } from "../services/messageService.js";
import { streamAgentReply } from "../services/aiService.js";

const GUEST_PREVIEW_LIMIT = 6;

async function resolveAgentAccess({ agentId, shareId, userId }) {
  if (agentId) {
    const agent = await getAgentById(agentId);

    if (!agent || agent.createdBy !== userId) {
      return null;
    }

    return { agent, userId, isGuest: false };
  }

  if (!shareId) {
    return null;
  }

  const agent = await getAgentByShareId(shareId);

  if (!agent) {
    return null;
  }

  const resolvedUserId = userId || `guest:${shareId}`;
  return { agent, userId: resolvedUserId, isGuest: !userId };
}

export async function getConversationHistory(req, res) {
  const agent = await getAgentById(req.params.agentId);

  if (!agent || agent.createdBy !== req.userId) {
    return res.status(404).json({ error: "Conversation not found." });
  }

  const messages = await listMessagesByAgentId(agent._id, {
    limit: 60,
    userId: req.userId,
  });

  return res.json({ messages });
}

export async function postChat(req, res) {
  const message = req.body?.message?.trim();
  const shareId = req.body?.shareId;
  const agentId = req.body?.agentId;
  const guestSessionId = req.body?.guestSessionId?.trim();

  if (!message) {
    return res.status(400).json({ error: "Write a message first." });
  }

  const access = await resolveAgentAccess({
    agentId,
    shareId,
    userId: req.userId || (guestSessionId ? `guest:${guestSessionId}` : null),
  });

  if (!access) {
    return res.status(404).json({ error: "Agent not found." });
  }

  if (access.isGuest) {
    const previewCount = await countUserMessages(access.agent._id, access.userId);
    if (previewCount >= GUEST_PREVIEW_LIMIT) {
      return res.status(402).json({ error: "This preview is over. Sign in to keep going." });
    }
  }

  const history = await listMessagesByAgentId(access.agent._id, {
    limit: 24,
    userId: access.userId,
  });

  await createMessageRecord({
    agentId: access.agent._id,
    content: message,
    role: "user",
    userId: access.userId,
  });

  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.flushHeaders?.();

  try {
    const assistantReply = await streamAgentReply({
      agent: access.agent,
      history: [...history, { role: "user", content: message }],
      onText: (chunk) => res.write(chunk),
    });

    await createMessageRecord({
      agentId: access.agent._id,
      content: assistantReply,
      role: "assistant",
      userId: access.userId,
    });

    res.end();
  } catch (error) {
    console.error("Chat reply failed", error);

    if (!res.headersSent) {
      return res.status(500).json({ error: "The reply could not be generated." });
    }

    res.write("\n\nI hit a problem while replying.");
    res.end();
  }
}
