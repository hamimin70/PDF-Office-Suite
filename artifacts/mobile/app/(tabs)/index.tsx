import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FileCard } from "@/components/FileCard";
import { SectionHeader } from "@/components/SectionHeader";
import { ToolCard } from "@/components/ToolCard";
import { useFiles } from "@/context/FilesContext";
import { useColors } from "@/hooks/useColors";
import { PDF_TOOLS, CONVERTER_TOOLS } from "./tools";

const QUICK_ACTIONS = PDF_TOOLS.slice(0, 4);

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { files, removeFile } = useFiles();
  const recentFiles = files.slice(0, 5);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <LinearGradient
        colors={[colors.primary, "#FF4B6E"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <Text style={styles.heroTitle}>Total PDF Office</Text>
        <Text style={styles.heroSubtitle}>PDF tools, converters & more</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={styles.statNum}>{files.length}</Text>
            <Text style={styles.statLabel}>Files</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>8+</Text>
            <Text style={styles.statLabel}>PDF Tools</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.stat}>
            <Text style={styles.statNum}>10+</Text>
            <Text style={styles.statLabel}>Converters</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.quickGrid}>
        {QUICK_ACTIONS.map((tool) => (
          <TouchableOpacity
            key={tool.id}
            style={[styles.quickBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => router.push({ pathname: "/tool/[id]", params: { id: tool.id } })}
            activeOpacity={0.7}
          >
            <View style={[styles.quickIcon, { backgroundColor: tool.bgColor }]}>
              <Ionicons name={tool.icon as any} size={22} color={tool.color} />
            </View>
            <Text style={[styles.quickLabel, { color: colors.foreground }]} numberOfLines={2}>
              {tool.title}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <SectionHeader
        title="PDF Tools"
        action="See all"
        onAction={() => router.push("/(tabs)/tools")}
      />
      {PDF_TOOLS.slice(4).map((tool) => (
        <ToolCard
          key={tool.id}
          tool={tool}
          onPress={(t) => router.push({ pathname: "/tool/[id]", params: { id: t.id } })}
        />
      ))}

      <SectionHeader
        title="Recent Files"
        action={files.length > 0 ? "See all" : undefined}
        onAction={() => router.push("/(tabs)/files")}
      />
      {recentFiles.length === 0 ? (
        <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="document-outline" size={36} color={colors.mutedForeground} />
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            No files yet. Start using a tool above.
          </Text>
        </View>
      ) : (
        recentFiles.map((f) => (
          <FileCard key={f.id} file={f} onDelete={removeFile} />
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  hero: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 20,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: "800",
    fontFamily: "Inter_700Bold",
    color: "#FFF",
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    fontFamily: "Inter_400Regular",
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  stat: {
    flex: 1,
    alignItems: "center",
  },
  statNum: {
    fontSize: 22,
    fontWeight: "800",
    fontFamily: "Inter_700Bold",
    color: "#FFF",
  },
  statLabel: {
    fontSize: 11,
    color: "rgba(255,255,255,0.75)",
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 32,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  quickGrid: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  quickBtn: {
    flex: 1,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 8,
  },
  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  quickLabel: {
    fontSize: 11,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
    textAlign: "center",
    lineHeight: 15,
  },
  emptyBox: {
    padding: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    gap: 10,
    borderStyle: "dashed",
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
