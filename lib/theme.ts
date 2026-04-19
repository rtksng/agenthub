export const colors = {
  background: "#070a10",
  surface: "#10161f",
  surfaceStrong: "#161d28",
  surfaceMuted: "#0b1016",
  surfaceElevated: "#1a2230",
  border: "#1f2a3a",
  borderStrong: "#2a3750",
  text: "#f4f7fb",
  textMuted: "#8a9cb2",
  textSubtle: "#5d6f87",
  accent: "#5af2b1",
  accentStrong: "#3bd095",
  accentAlt: "#ff846a",
  accentSoft: "#69d8ff",
  danger: "#ff6b7d",
  warning: "#ffb84d",
  tabBarBackground: "rgba(10,14,20,0.72)",
  tabBarBorder: "rgba(255,255,255,0.06)",
  cardGlow: "rgba(90,242,177,0.08)",
};

export const spacing = {
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const shadow = {
  card: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 3,
  },
  floating: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 24,
    elevation: 6,
  },
};

export const typography = {
  display: { fontSize: 32, fontWeight: "800", letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: "700", letterSpacing: -0.2 },
  body: { fontSize: 15, fontWeight: "500" },
  caption: { fontSize: 13, fontWeight: "600", letterSpacing: 0.2 },
} as const;
