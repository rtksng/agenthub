import * as Linking from "expo-linking";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:4000";

export const FREE_AGENT_LIMIT = 3;

interface ApiFetchOptions extends RequestInit {
  token?: string | null;
  demoUserId?: string | null;
}

export async function apiFetch(path: string, options: ApiFetchOptions = {}) {
  const { token, demoUserId, headers, body, ...rest } = options;

  const requestHeaders = new Headers(headers || {});

  if (body && !(body instanceof FormData) && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  } else if (demoUserId) {
    requestHeaders.set("x-demo-user-id", demoUserId);
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: requestHeaders,
    body,
  });
}

export async function parseApiError(response: Response) {
  try {
    const data = await response.json();
    return data.error || "Something went wrong.";
  } catch {
    return "Something went wrong.";
  }
}

export function buildShareUrl(shareId: string) {
  const explicitBase = process.env.EXPO_PUBLIC_SHARE_BASE_URL?.replace(/\/$/, "");

  if (explicitBase) {
    return `${explicitBase}/share/${shareId}`;
  }

  return Linking.createURL(`/share/${shareId}`);
}
