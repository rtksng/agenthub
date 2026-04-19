import {
  countAgentsByUser,
  createAgentRecord,
  deleteAgentRecord,
  getAgentById,
  getAgentByShareId,
  listAgentsByUser,
} from "../services/agentService.js";
import { generateAgentBlueprint } from "../services/aiService.js";
import { getUserPlan } from "../services/userService.js";

const FREE_AGENT_LIMIT = 3;

export async function createAgent(req, res) {
  const topic = req.body?.topic?.trim();

  if (!topic) {
    return res.status(400).json({ error: "Tell me what this agent should do." });
  }

  const [plan, count] = await Promise.all([getUserPlan(req), countAgentsByUser(req.userId)]);

  if (plan !== "pro" && count >= FREE_AGENT_LIMIT) {
    return res.status(402).json({ error: "Free accounts can create up to 3 agents." });
  }

  const blueprint = await generateAgentBlueprint(topic);
  const agent = await createAgentRecord({
    createdBy: req.userId,
    name: blueprint.name,
    topic: blueprint.topic,
    systemPrompt: blueprint.systemPrompt,
  });

  return res.status(201).json({ agent, plan });
}

export async function getAgents(req, res) {
  const [agents, plan] = await Promise.all([listAgentsByUser(req.userId), getUserPlan(req)]);
  return res.json({ agents, plan });
}

export async function getSharedAgent(req, res) {
  const agent = await getAgentByShareId(req.params.shareId);

  if (!agent) {
    return res.status(404).json({ error: "That agent link no longer works." });
  }

  return res.json({
    agent: {
      _id: agent._id,
      name: agent.name,
      topic: agent.topic,
      shareId: agent.shareId,
    },
  });
}

export async function deleteAgent(req, res) {
  const agent = await getAgentById(req.params.id);

  if (!agent || agent.createdBy !== req.userId) {
    return res.status(404).json({ error: "Agent not found." });
  }

  await deleteAgentRecord(req.params.id);
  return res.status(204).send();
}
