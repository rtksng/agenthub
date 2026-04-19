import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    agentId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
      ref: "Agent",
    },
    userId: {
      type: String,
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  },
);

messageSchema.index({ agentId: 1, userId: 1, createdAt: 1 });

export default mongoose.models.Message || mongoose.model("Message", messageSchema);
