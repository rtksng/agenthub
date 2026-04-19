import { Router } from "express";
import { getConversationHistory, postChat } from "../controllers/chatController.js";
import { attachOptionalUser, requireApiUser } from "../middleware/auth.js";

const router = Router();

router.post("/", attachOptionalUser, postChat);
router.get("/:agentId", requireApiUser, getConversationHistory);

export default router;
