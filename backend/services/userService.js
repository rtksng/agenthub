import { clerkClient, getAuth } from "@clerk/express";
import User from "../models/User.js";
import { clerkAuthConfigured } from "../middleware/auth.js";
import { isDatabaseReady, memoryStore } from "./memoryStore.js";

function serializeUser(user) {
  if (!user) {
    return null;
  }

  const raw = typeof user.toObject === "function" ? user.toObject() : user;

  return {
    clerkUserId: raw.clerkUserId,
    email: raw.email,
    firstName: raw.firstName,
    imageUrl: raw.imageUrl,
    plan: raw.plan || "free",
  };
}

function normalizePlan(value) {
  return value === "pro" ? "pro" : value === "free" ? "free" : null;
}

function readPlanFromSessionClaims(sessionClaims) {
  return (
    normalizePlan(sessionClaims?.plan) ||
    normalizePlan(sessionClaims?.metadata?.plan) ||
    normalizePlan(sessionClaims?.publicMetadata?.plan) ||
    normalizePlan(sessionClaims?.privateMetadata?.plan) ||
    normalizePlan(sessionClaims?.public_metadata?.plan) ||
    normalizePlan(sessionClaims?.private_metadata?.plan)
  );
}

async function getPersistedUserPlan(clerkUserId) {
  if (isDatabaseReady()) {
    const user = await User.findOne({ clerkUserId }).lean();
    return user?.plan || "free";
  }

  return memoryStore.users.get(clerkUserId)?.plan || "free";
}

async function getClerkUserPlan(userId) {
  const user = await clerkClient.users.getUser(userId);

  return (
    normalizePlan(user.privateMetadata?.plan) ||
    normalizePlan(user.publicMetadata?.plan) ||
    normalizePlan(user.unsafeMetadata?.plan) ||
    "free"
  );
}

export async function getUserPlan(reqOrUserId) {
  if (typeof reqOrUserId === "string") {
    return getPersistedUserPlan(reqOrUserId);
  }

  if (!clerkAuthConfigured) {
    return "free";
  }

  const { sessionClaims, userId } = getAuth(reqOrUserId);
  const planFromClaims = readPlanFromSessionClaims(sessionClaims);

  if (planFromClaims) {
    return planFromClaims;
  }

  if (!userId) {
    return "free";
  }

  try {
    return await getClerkUserPlan(userId);
  } catch (error) {
    console.warn("Unable to read plan from Clerk. Falling back to free plan.", error);
    return "free";
  }
}

export async function upsertUser(user) {
  if (isDatabaseReady()) {
    const saved = await User.findOneAndUpdate(
      { clerkUserId: user.clerkUserId },
      { $set: user },
      { new: true, upsert: true },
    );

    return serializeUser(saved);
  }

  const existing = memoryStore.users.get(user.clerkUserId) || {};
  const next = {
    ...existing,
    ...user,
    plan: user.plan || existing.plan || "free",
  };

  memoryStore.users.set(user.clerkUserId, next);
  return serializeUser(next);
}

export async function deleteUser(clerkUserId) {
  if (isDatabaseReady()) {
    await User.findOneAndDelete({ clerkUserId });
    return;
  }

  memoryStore.users.delete(clerkUserId);
}
