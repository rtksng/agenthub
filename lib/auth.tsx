import { ClerkProvider, useAuth as useClerkAuth, useClerk, useUser } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

const DEMO_STORAGE_KEY = "agenthub.demo-session";

export const CLERK_ENABLED = Boolean(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);

export interface AppUser {
  id: string;
  fullName?: string | null;
  email?: string | null;
  imageUrl?: string | null;
}

interface AppAuthContextValue {
  isLoaded: boolean;
  isSignedIn: boolean;
  isDemo: boolean;
  user: AppUser | null;
  getToken: () => Promise<string | null>;
  signOut: () => Promise<void>;
  signInDemo: () => Promise<void>;
}

const AuthContext = createContext<AppAuthContextValue | null>(null);

function ClerkAuthBridge({ children }: React.PropsWithChildren) {
  const { isLoaded, isSignedIn, getToken } = useClerkAuth({ treatPendingAsSignedOut: false });
  const { user } = useUser();
  const { signOut } = useClerk();

  const value = useMemo<AppAuthContextValue>(
    () => ({
      isLoaded,
      isSignedIn: Boolean(isSignedIn),
      isDemo: false,
      user: user
        ? {
            id: user.id,
            fullName: user.fullName,
            email: user.primaryEmailAddress?.emailAddress ?? null,
            imageUrl: user.imageUrl,
          }
        : null,
      getToken: async () => (await getToken()) ?? null,
      signOut,
      signInDemo: async () => {},
    }),
    [getToken, isLoaded, isSignedIn, signOut, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

function DemoAuthProvider({ children }: React.PropsWithChildren) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);

  useEffect(() => {
    let isMounted = true;

    (async () => {
      const raw = await AsyncStorage.getItem(DEMO_STORAGE_KEY);
      if (!isMounted) {
        return;
      }

      if (raw) {
        setUser(JSON.parse(raw) as AppUser);
      }

      setIsLoaded(true);
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  const value = useMemo<AppAuthContextValue>(
    () => ({
      isLoaded,
      isSignedIn: Boolean(user),
      isDemo: true,
      user,
      getToken: async () => null,
      signOut: async () => {
        setUser(null);
        await AsyncStorage.removeItem(DEMO_STORAGE_KEY);
      },
      signInDemo: async () => {
        const demoUser = {
          id: "demo-user",
          fullName: "Demo User",
          email: "demo@agenthub.local",
          imageUrl: null,
        } satisfies AppUser;

        setUser(demoUser);
        await AsyncStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(demoUser));
      },
    }),
    [isLoaded, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function AppAuthProvider({ children }: React.PropsWithChildren) {
  if (CLERK_ENABLED) {
    const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

    if (!publishableKey) {
      throw new Error("EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY is missing.");
    }

    return (
      <ClerkProvider
        publishableKey={publishableKey}
        tokenCache={tokenCache}
      >
        <ClerkAuthBridge>{children}</ClerkAuthBridge>
      </ClerkProvider>
    );
  }

  return <DemoAuthProvider>{children}</DemoAuthProvider>;
}

export function useAppAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAppAuth must be used inside AppAuthProvider.");
  }

  return context;
}
