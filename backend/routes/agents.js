import { Router } from "express";
import { createAgent, deleteAgent, getAgents, getSharedAgent } from "../controllers/agentsController.js";
import { requireApiUser } from "../middleware/auth.js";

const router = Router();

router.get("/", requireApiUser, getAgents);
router.post("/", requireApiUser, createAgent);
router.get("/share/:shareId", getSharedAgent);
router.delete("/:id", requireApiUser, deleteAgent);

export default router;
