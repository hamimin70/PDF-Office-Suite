import { router } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SectionHeader } from "@/components/SectionHeader";
import { ToolCard, ToolGrid } from "@/components/ToolCard";
import { useColors } from "@/hooks/useColors";
import { CONVERTER_TOOLS } from "./tools";

const DOC_CONVERTERS = CONVERTER_TOOLS.filter((t) =>
  ["pdf-to-word", "word-to-pdf", "pdf-to-excel", "excel-to-pdf", "ppt-to-pdf"].includes(t.id)
);

const IMAGE_CONVERTERS = CONVERTER_TOOLS.filter((t) =>
  ["image-to-pdf", "pdf-to-image", "png-to-jpg"].includes(t.id)
);

export default function ConvertScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const handlePress = (tool: (typeof CONVERTER_TOOLS)[0]) => {
    router.push({ pathname: "/tool/[id]", params: { id: tool.id } });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: colors.foreground }]}>Converters</Text>
      <Text style={[styles.screenSub, { color: colors.mutedForeground }]}>
        Convert between any document or image format
      </Text>

      <SectionHeader title="Document Converters" />
      {DOC_CONVERTERS.map((tool) => (
        <ToolCard key={tool.id} tool={tool} onPress={handlePress} />
      ))}

      <SectionHeader title="Image Converters" />
      {IMAGE_CONVERTERS.map((tool) => (
        <ToolCard key={tool.id} tool={tool} onPress={handlePress} />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: "800",
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  screenSub: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    marginBottom: 20,
  },
});
