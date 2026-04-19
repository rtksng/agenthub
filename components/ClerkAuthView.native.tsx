import { useSignIn, useSignUp } from "@clerk/expo/legacy";
import { colors, radius, spacing } from "../lib/theme";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type AuthMode = "signIn" | "signUp" | "verify";

type ClerkErrorLike = {
  errors?: Array<{
    longMessage?: string;
    message?: string;
  }>;
};

function getClerkErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null && "errors" in error) {
    const details = (error as ClerkErrorLike).errors;
    const firstMessage = details?.find((item) => item.longMessage || item.message);

    if (firstMessage?.longMessage || firstMessage?.message) {
      return firstMessage.longMessage ?? firstMessage.message ?? "Something went wrong.";
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}

export default function ClerkAuthView() {
  const { isLoaded: isSignInLoaded, signIn, setActive: setActiveSignIn } = useSignIn();
  const { isLoaded: isSignUpLoaded, signUp, setActive: setActiveSignUp } = useSignUp();

  const [mode, setMode] = useState<AuthMode>("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const isLoaded = isSignInLoaded && isSignUpLoaded;

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError(null);
    setInfo(null);

    if (nextMode !== "verify") {
      setCode("");
    }
  };

  const handleSignIn = async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Enter your email and password.");
      return;
    }

    if (!isSignInLoaded || !signIn || !setActiveSignIn) {
      return;
    }

    setPending(true);
    setError(null);
    setInfo(null);

    try {
      const result = await signIn.create({
        strategy: "password",
        identifier: normalizedEmail,
        password,
      });

      if (result.status === "complete" && result.createdSessionId) {
        await setActiveSignIn({ session: result.createdSessionId });
        return;
      }

      setError("This sign-in needs another step that is not enabled in this screen yet.");
    } catch (cause) {
      setError(getClerkErrorMessage(cause));
    } finally {
      setPending(false);
    }
  };

  const handleSignUp = async () => {
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError("Enter your email and password.");
      return;
    }

    if (!isSignUpLoaded || !signUp || !setActiveSignUp) {
      return;
    }

    setPending(true);
    setError(null);
    setInfo(null);

    try {
      const result = await signUp.create({
        emailAddress: normalizedEmail,
        password,
      });

      if (result.status === "complete" && result.createdSessionId) {
        await setActiveSignUp({ session: result.createdSessionId });
        return;
      }

      await result.prepareEmailAddressVerification({ strategy: "email_code" });
      switchMode("verify");
      setInfo("Check your email for the verification code.");
    } catch (cause) {
      setError(getClerkErrorMessage(cause));
    } finally {
      setPending(false);
    }
  };

  const handleVerify = async () => {
    const normalizedCode = code.trim();

    if (!normalizedCode) {
      setError("Enter the code from your email.");
      return;
    }

    if (!isSignUpLoaded || !signUp || !setActiveSignUp) {
      return;
    }

    setPending(true);
    setError(null);

    try {
      const result = await signUp.attemptEmailAddressVerification({ code: normalizedCode });

      if (result.status === "complete" && result.createdSessionId) {
        await setActiveSignUp({ session: result.createdSessionId });
        return;
      }

      setError("That code did not finish sign-up. Please try again.");
    } catch (cause) {
      setError(getClerkErrorMessage(cause));
    } finally {
      setPending(false);
    }
  };

  if (!isLoaded) {
    return (
      <View style={styles.loadingWrap}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  const isVerifyMode = mode === "verify";
  const title = isVerifyMode
    ? "Enter the code from your email"
    : mode === "signUp"
      ? "Create your account"
      : "Welcome back";
  const body = isVerifyMode
    ? "Finish sign-up with the one-time code Clerk sent you."
    : "This version works inside Expo Go, so you can sign in without a custom build.";

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={styles.wrap}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.body}>{body}</Text>
        </View>

        {!isVerifyMode ? (
          <View style={styles.toggleRow}>
            <Pressable
              onPress={() => switchMode("signIn")}
              style={[styles.toggleButton, mode === "signIn" ? styles.toggleButtonActive : null]}
            >
              <Text style={[styles.toggleText, mode === "signIn" ? styles.toggleTextActive : null]}>
                Sign in
              </Text>
            </Pressable>
            <Pressable
              onPress={() => switchMode("signUp")}
              style={[styles.toggleButton, mode === "signUp" ? styles.toggleButtonActive : null]}
            >
              <Text style={[styles.toggleText, mode === "signUp" ? styles.toggleTextActive : null]}>
                Create account
              </Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.form}>
          {!isVerifyMode ? (
            <>
              <View style={styles.field}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  onChangeText={setEmail}
                  placeholder="you@example.com"
                  placeholderTextColor={colors.textMuted}
                  style={styles.input}
                  value={email}
                />
              </View>

              <View style={styles.field}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.textMuted}
                  secureTextEntry
                  style={styles.input}
                  value={password}
                />
              </View>
            </>
          ) : (
            <View style={styles.field}>
              <Text style={styles.label}>Verification code</Text>
              <TextInput
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="number-pad"
                onChangeText={setCode}
                placeholder="123456"
                placeholderTextColor={colors.textMuted}
                style={styles.input}
                value={code}
              />
            </View>
          )}

          {error ? <Text style={styles.error}>{error}</Text> : null}
          {info ? <Text style={styles.info}>{info}</Text> : null}

          <Pressable
            disabled={pending}
            onPress={isVerifyMode ? handleVerify : mode === "signUp" ? handleSignUp : handleSignIn}
            style={({ pressed }) => [
              styles.primaryButton,
              pressed ? styles.primaryButtonPressed : null,
              pending ? styles.primaryButtonDisabled : null,
            ]}
          >
            {pending ? (
              <ActivityIndicator color={colors.surfaceMuted} />
            ) : (
              <Text style={styles.primaryButtonText}>
                {isVerifyMode ? "Finish sign-up" : mode === "signUp" ? "Create account" : "Sign in"}
              </Text>
            )}
          </Pressable>

          {isVerifyMode ? (
            <Pressable onPress={() => switchMode("signUp")} style={styles.secondaryAction}>
              <Text style={styles.secondaryActionText}>Use a different email</Text>
            </Pressable>
          ) : mode === "signUp" ? (
            <Pressable onPress={() => switchMode("signIn")} style={styles.secondaryAction}>
              <Text style={styles.secondaryActionText}>Already have an account? Sign in</Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => switchMode("signUp")} style={styles.secondaryAction}>
              <Text style={styles.secondaryActionText}>Need an account? Create one</Text>
            </Pressable>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
  },
  loadingWrap: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    padding: spacing.xl,
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: 24,
    fontWeight: "800",
    lineHeight: 30,
  },
  body: {
    color: colors.textMuted,
    fontSize: 15,
    lineHeight: 22,
  },
  toggleRow: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    flexDirection: "row",
    marginBottom: spacing.lg,
    padding: 4,
  },
  toggleButton: {
    alignItems: "center",
    borderRadius: radius.sm,
    flex: 1,
    paddingVertical: spacing.sm,
  },
  toggleButtonActive: {
    backgroundColor: colors.surfaceStrong,
  },
  toggleText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: "700",
  },
  toggleTextActive: {
    color: colors.text,
  },
  form: {
    gap: spacing.md,
  },
  field: {
    gap: spacing.xs,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "700",
  },
  input: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    color: colors.text,
    fontSize: 16,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    lineHeight: 20,
  },
  info: {
    color: colors.accentSoft,
    fontSize: 14,
    lineHeight: 20,
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    marginTop: spacing.xs,
    minHeight: 52,
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  primaryButtonPressed: {
    opacity: 0.92,
  },
  primaryButtonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    color: colors.surfaceMuted,
    fontSize: 16,
    fontWeight: "800",
  },
  secondaryAction: {
    alignItems: "center",
    paddingTop: spacing.sm,
  },
  secondaryActionText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: "600",
  },
});
