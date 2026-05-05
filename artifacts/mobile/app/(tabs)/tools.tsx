import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { SectionHeader } from "@/components/SectionHeader";
import { ToolCard, Tool } from "@/components/ToolCard";
import { useColors } from "@/hooks/useColors";

export const PDF_TOOLS: Tool[] = [
  {
    id: "merge",
    title: "Merge PDF",
    subtitle: "Combine multiple PDFs into one",
    icon: "git-merge",
    iconFamily: "Ionicons",
    color: "#E8002D",
    bgColor: "rgba(232,0,45,0.12)",
  },
  {
    id: "split",
    title: "Split PDF",
    subtitle: "Divide a PDF into separate files",
    icon: "git-branch",
    iconFamily: "Ionicons",
    color: "#FF6B35",
    bgColor: "rgba(255,107,53,0.12)",
  },
  {
    id: "compress",
    title: "Compress PDF",
    subtitle: "Reduce file size without losing quality",
    icon: "archive",
    iconFamily: "Ionicons",
    color: "#3B82F6",
    bgColor: "rgba(59,130,246,0.12)",
  },
  {
    id: "protect",
    title: "Protect PDF",
    subtitle: "Password-protect your PDF files",
    icon: "lock-closed",
    iconFamily: "Ionicons",
    color: "#8B5CF6",
    bgColor: "rgba(139,92,246,0.12)",
  },
  {
    id: "unlock",
    title: "Unlock PDF",
    subtitle: "Remove password from a PDF",
    icon: "lock-open",
    iconFamily: "Ionicons",
    color: "#10B981",
    bgColor: "rgba(16,185,129,0.12)",
  },
  {
    id: "annotate",
    title: "Annotate PDF",
    subtitle: "Highlight, draw and sign PDFs",
    icon: "pencil",
    iconFamily: "Ionicons",
    color: "#F59E0B",
    bgColor: "rgba(245,158,11,0.12)",
  },
  {
    id: "create",
    title: "Create PDF",
    subtitle: "Create PDF from images or text",
    icon: "add-circle",
    iconFamily: "Ionicons",
    color: "#EC4899",
    bgColor: "rgba(236,72,153,0.12)",
  },
  {
    id: "sign",
    title: "Sign PDF",
    subtitle: "Add your signature to any PDF",
    icon: "create",
    iconFamily: "Ionicons",
    color: "#0EA5E9",
    bgColor: "rgba(14,165,233,0.12)",
  },
];

export const CONVERTER_TOOLS: Tool[] = [
  {
    id: "pdf-to-word",
    title: "PDF to Word",
    subtitle: "Convert PDF to editable .docx",
    icon: "file-word",
    iconFamily: "MaterialCommunityIcons",
    color: "#2B7CD3",
    bgColor: "rgba(43,124,211,0.12)",
  },
  {
    id: "word-to-pdf",
    title: "Word to PDF",
    subtitle: "Convert .docx or .doc to PDF",
    icon: "document-text",
    iconFamily: "Ionicons",
    color: "#E8002D",
    bgColor: "rgba(232,0,45,0.12)",
  },
  {
    id: "pdf-to-excel",
    title: "PDF to Excel",
    subtitle: "Extract tables from PDF",
    icon: "file-excel",
    iconFamily: "MaterialCommunityIcons",
    color: "#1D7044",
    bgColor: "rgba(29,112,68,0.12)",
  },
  {
    id: "excel-to-pdf",
    title: "Excel to PDF",
    subtitle: "Convert spreadsheets to PDF",
    icon: "document",
    iconFamily: "Ionicons",
    color: "#E8002D",
    bgColor: "rgba(232,0,45,0.12)",
  },
  {
    id: "ppt-to-pdf",
    title: "PPT to PDF",
    subtitle: "Convert presentations to PDF",
    icon: "file-powerpoint",
    iconFamily: "MaterialCommunityIcons",
    color: "#C7460F",
    bgColor: "rgba(199,70,15,0.12)",
  },
  {
    id: "image-to-pdf",
    title: "Image to PDF",
    subtitle: "JPG, PNG or photos to PDF",
    icon: "image",
    iconFamily: "Ionicons",
    color: "#9B59B6",
    bgColor: "rgba(155,89,182,0.12)",
  },
  {
    id: "pdf-to-image",
    title: "PDF to Image",
    subtitle: "Convert PDF pages to images",
    icon: "images",
    iconFamily: "Ionicons",
    color: "#F59E0B",
    bgColor: "rgba(245,158,11,0.12)",
  },
  {
    id: "png-to-jpg",
    title: "PNG to JPG",
    subtitle: "Convert between image formats",
    icon: "swap-horizontal",
    iconFamily: "Ionicons",
    color: "#10B981",
    bgColor: "rgba(16,185,129,0.12)",
  },
];

export default function ToolsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: colors.foreground }]}>PDF Tools</Text>
      <Text style={[styles.screenSub, { color: colors.mutedForeground }]}>
        Professional tools for all your PDF needs
      </Text>

      <SectionHeader title="Document Operations" />
      {PDF_TOOLS.map((tool) => (
        <ToolCard
          key={tool.id}
          tool={tool}
          onPress={(t) => router.push({ pathname: "/tool/[id]", params: { id: t.id } })}
        />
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
