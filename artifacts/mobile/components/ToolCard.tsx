import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

export interface Tool {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  iconFamily: "Ionicons" | "MaterialCommunityIcons";
  color: string;
  bgColor: string;
}

interface ToolCardProps {
  tool: Tool;
  onPress: (tool: Tool) => void;
  compact?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function ToolCard({ tool, onPress, compact = false }: ToolCardProps) {
  const colors = useColors();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    onPress(tool);
  };

  const IconComponent =
    tool.iconFamily === "MaterialCommunityIcons"
      ? MaterialCommunityIcons
      : Ionicons;

  if (compact) {
    return (
      <AnimatedPressable
        style={[animStyle, styles.compactCard, { backgroundColor: colors.card, borderColor: colors.border }]}
        onPress={handlePress}
        onPressIn={() => { scale.value = withSpring(0.95); }}
        onPressOut={() => { scale.value = withSpring(1); }}
      >
        <View style={[styles.compactIconWrap, { backgroundColor: tool.bgColor }]}>
          <IconComponent name={tool.icon as any} size={20} color={tool.color} />
        </View>
        <Text style={[styles.compactTitle, { color: colors.foreground }]} numberOfLines={2}>
          {tool.title}
        </Text>
      </AnimatedPressable>
    );
  }

  return (
    <AnimatedPressable
      style={[animStyle, styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}
      onPress={handlePress}
      onPressIn={() => { scale.value = withSpring(0.96); }}
      onPressOut={() => { scale.value = withSpring(1); }}
    >
      <View style={[styles.iconWrap, { backgroundColor: tool.bgColor }]}>
        <IconComponent name={tool.icon as any} size={26} color={tool.color} />
      </View>
      <View style={styles.textWrap}>
        <Text style={[styles.title, { color: colors.foreground }]}>{tool.title}</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{tool.subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={colors.mutedForeground} />
    </AnimatedPressable>
  );
}

export function ToolGrid({ tools, onPress }: { tools: Tool[]; onPress: (t: Tool) => void }) {
  const colors = useColors();
  return (
    <View style={styles.grid}>
      {tools.map((tool) => (
        <ToolCard key={tool.id} tool={tool} onPress={onPress} compact />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    gap: 14,
  },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontSize: 15,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  compactCard: {
    width: "47%",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "flex-start",
    gap: 10,
  },
  compactIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  compactTitle: {
    fontSize: 13,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    lineHeight: 18,
  },
});
