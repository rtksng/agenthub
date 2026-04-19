import { clerkMiddleware, getAuth } from "@clerk/express";

export const clerkAuthConfigured = Boolean(
  process.env.CLERK_SECRET_KEY && process.env.CLERK_PUBLISHABLE_KEY,
);

export const maybeUseClerkMiddleware = clerkAuthConfigured
  ? clerkMiddleware()
  : (_req, _res, next) => next();

export function requireApiUser(req, res, next) {
  if (clerkAuthConfigured) {
    const { userId } = getAuth(req);

    if (!userId) {
      return res.status(401).json({ error: "You need to sign in first." });
    }

    req.userId = userId;
    return next();
  }

  req.userId = req.header("x-demo-user-id") || "demo-user";
  return next();
}

export function attachOptionalUser(req, _res, next) {
  if (clerkAuthConfigured) {
    const { userId } = getAuth(req);
    req.userId = userId || null;
    return next();
  }

  req.userId = req.header("x-demo-user-id") || null;
  return next();
}
