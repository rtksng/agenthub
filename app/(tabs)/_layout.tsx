import { useAppAuth } from "../../lib/auth";
import { colors, radius } from "../../lib/theme";
import { Ionicons } from "@expo/vector-icons";
import { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Redirect, Tabs } from "expo-router";
import { BlurView } from "expo-blur";
import { useEffect } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const TAB_ICONS: Record<string, { focused: keyof typeof Ionicons.glyphMap; outline: keyof typeof Ionicons.glyphMap; label: string }> = {
  index: { focused: "sparkles", outline: "sparkles-outline", label: "Home" },
  create: { focused: "add-circle", outline: "add-circle-outline", label: "Create" },
};

function TabButton({
  focused,
  iconSet,
  label,
  onPress,
}: {
  focused: boolean;
  iconSet: { focused: keyof typeof Ionicons.glyphMap; outline: keyof typeof Ionicons.glyphMap };
  label: string;
  onPress: () => void;
}) {
  const progress = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(focused ? 1 : 0, {
      duration: 220,
      easing: Easing.out(Easing.cubic),
    });
  }, [focused, progress]);

  const containerStyle = useAnimatedStyle(() => ({
    backgroundColor: `rgba(90,242,177,${progress.value * 0.12})`,
    transform: [{ scale: 0.96 + progress.value * 0.04 }],
  }));

  const labelStyle = useAnimatedStyle(() => ({
    opacity: 0.55 + progress.value * 0.45,
  }));

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.tabButton, pressed && styles.tabButtonPressed]}
    >
      <Animated.View style={[styles.tabInner, containerStyle]}>
        <Ionicons
          color={focused ? colors.accent : colors.textMuted}
          name={focused ? iconSet.focused : iconSet.outline}
          size={22}
        />
        <Animated.Text
          style={[styles.tabLabel, labelStyle, { color: focused ? colors.accent : colors.textMuted }]}
        >
          {label}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

function GlassTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.tabBarWrapper, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <BlurView
        experimentalBlurMethod="dimezisBlurView"
        intensity={Platform.OS === "ios" ? 40 : 60}
        style={styles.blur}
        tint="dark"
      />
      <View style={styles.tabBarOverlay} />
      <View style={styles.tabBarRow}>
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          const config = TAB_ICONS[route.name];
          if (!config) {
            return null;
          }

          const onPress = () => {
            const event = navigation.emit({
              canPreventDefault: true,
              target: route.key,
              type: "tabPress",
            });

            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name as never);
            }
          };

          return (
            <TabButton
              focused={focused}
              iconSet={config}
              key={route.key}
              label={config.label}
              onPress={onPress}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  const { isLoaded, isSignedIn } = useAppAuth();

  if (!isLoaded) {
    return null;
  }

  if (!isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Tabs
      screenOptions={{
        animation: "shift",
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
      }}
      tabBar={(props) => <GlassTabBar {...props} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="create" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarWrapper: {
    backgroundColor: "transparent",
    left: 0,
    paddingHorizontal: 18,
    paddingTop: 8,
    position: "absolute",
    right: 0,
    bottom: 0,
  },
  blur: {
    borderTopColor: colors.tabBarBorder,
    borderTopWidth: StyleSheet.hairlineWidth,
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  tabBarOverlay: {
    backgroundColor: colors.tabBarBackground,
    bottom: 0,
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
  },
  tabBarRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 6,
    justifyContent: "space-around",
    paddingTop: 6,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 6,
  },
  tabButtonPressed: {
    opacity: 0.85,
  },
  tabInner: {
    alignItems: "center",
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: 8,
    justifyContent: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
