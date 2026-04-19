import "react-native-reanimated";
import { AppAuthProvider } from "../lib/auth";
import { colors } from "../lib/theme";
import { StatusBar } from "expo-status-bar";
import { Stack } from "expo-router";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";

function RootNavigator() {
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          animation: "slide_from_right",
          contentStyle: { backgroundColor: colors.background },
          headerShown: false,
        }}
      >
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="chat/[agentId]" />
        <Stack.Screen name="share/[shareId]" />
        <Stack.Screen name="paywall" />
        <Stack.Screen name="onboarding" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AppAuthProvider>
      <RootNavigator />
    </AppAuthProvider>
  );
}
