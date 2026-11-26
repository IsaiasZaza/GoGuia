import { Platform, type ViewStyle } from "react-native";

export const colors = {
  orange: "#F27420",
  orangeDark: "#D65F15",
  orangeSoft: "#FDEEE2",
  navy: "#1F3A66",
  navyDeep: "#14264A",
  navySoft: "#E9EEF6",
  bg: "#F6F3EE",
  white: "#FFFFFF",
  text: "#1A2B47",
  muted: "#6B7280",
  faint: "#9AA1AD",
  border: "#ECE7E0",
  line: "#F1EDE7",
  red: "#B91C1C",
  redBg: "#FDECEC",
  green: "#15803D",
  greenBg: "#E8F6EC",
  amber: "#A15C07",
  amberBg: "#FDF3DC",
  blue: "#1D4ED8",
  blueBg: "#E3ECFD",
  card: "#FFFFFF",
  star: "#F5A524",
} as const;

export const fonts = {
  regular: "PlusJakartaSans_400Regular",
  medium: "PlusJakartaSans_500Medium",
  semibold: "PlusJakartaSans_600SemiBold",
  bold: "PlusJakartaSans_700Bold",
  extrabold: "PlusJakartaSans_800ExtraBold",
} as const;

export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const;

export const shadow: ViewStyle = Platform.select({
  ios: { shadowColor: "#1A2B47", shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 6 } },
  default: { elevation: 3, shadowColor: "#1A2B47" },
}) as ViewStyle;

export const shadowForte: ViewStyle = Platform.select({
  ios: { shadowColor: "#1A2B47", shadowOpacity: 0.16, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } },
  default: { elevation: 8, shadowColor: "#1A2B47" },
}) as ViewStyle;
