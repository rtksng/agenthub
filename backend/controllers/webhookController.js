import { Webhook } from "svix";
import { deleteUser, upsertUser } from "../services/userService.js";

export async function handleClerkWebhook(req, res) {
  if (!process.env.CLERK_WEBHOOK_SIGNING_SECRET) {
    return res.status(503).json({ error: "Webhook secret is missing." });
  }

  const svixId = req.header("svix-id");
  const svixTimestamp = req.header("svix-timestamp");
  const svixSignature = req.header("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return res.status(400).json({ error: "Missing webhook headers." });
  }

  let event;

  try {
    const webhook = new Webhook(process.env.CLERK_WEBHOOK_SIGNING_SECRET);
    event = webhook.verify(req.body, {
      "svix-id": svixId,
      "svix-signature": svixSignature,
      "svix-timestamp": svixTimestamp,
    });
  } catch (error) {
    console.error("Webhook verification failed", error);
    return res.status(400).json({ error: "Invalid webhook signature." });
  }

  if (event.type === "user.deleted") {
    await deleteUser(event.data.id);
    return res.status(204).send();
  }

  if (event.type === "user.created" || event.type === "user.updated") {
    await upsertUser({
      clerkUserId: event.data.id,
      email: event.data.email_addresses?.[0]?.email_address || null,
      firstName: event.data.first_name || null,
      imageUrl: event.data.image_url || null,
      plan: event.data.public_metadata?.plan || event.data.private_metadata?.plan || "free",
    });
  }

  return res.status(204).send();
}
