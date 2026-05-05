import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import { Alert, Platform, Pressable, Share, StyleSheet, Text, View } from "react-native";
import { useColors } from "@/hooks/useColors";
import { AppFile, FileType } from "@/context/FilesContext";

function getFileIcon(type: FileType): { icon: string; color: string; bg: string; family: "Ionicons" | "MaterialCommunityIcons" } {
  switch (type) {
    case "pdf":
      return { icon: "document-text", color: "#E8002D", bg: "rgba(232,0,45,0.12)", family: "Ionicons" };
    case "word":
      return { icon: "file-word", color: "#2B7CD3", bg: "rgba(43,124,211,0.12)", family: "MaterialCommunityIcons" };
    case "excel":
      return { icon: "file-excel", color: "#1D7044", bg: "rgba(29,112,68,0.12)", family: "MaterialCommunityIcons" };
    case "image":
      return { icon: "image", color: "#9B59B6", bg: "rgba(155,89,182,0.12)", family: "Ionicons" };
    case "ppt":
      return { icon: "file-powerpoint", color: "#C7460F", bg: "rgba(199,70,15,0.12)", family: "MaterialCommunityIcons" };
    default:
      return { icon: "document", color: "#6B7280", bg: "rgba(107,114,128,0.12)", family: "Ionicons" };
  }
}

function formatDate(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString();
}

export async function shareFile(file: AppFile) {
  if (Platform.OS === "web") {
    Alert.alert("Download", `"${file.name}" (${file.size}) — open the app on your phone to download files.`);
    return;
  }
  try {
    const message = `File: ${file.name}\nSize: ${file.size}\nOperation: ${file.operation ?? "Processed"}\nCreated: ${formatDate(file.createdAt)}`;
    await Share.share(
      {
        title: file.name,
        message,
        url: file.uri ?? undefined,
      },
      { dialogTitle: `Share ${file.name}` }
    );
  } catch {
    Alert.alert("Share failed", "Unable to open the share sheet. Please try again.");
  }
}

interface FileCardProps {
  file: AppFile;
  onDelete?: (id: string) => void;
  onPress?: (file: AppFile) => void;
}

export function FileCard({ file, onDelete, onPress }: FileCardProps) {
  const colors = useColors();
  const { icon, color, bg, family } = getFileIcon(file.type);
  const IconComponent = family === "MaterialCommunityIcons" ? MaterialCommunityIcons : Ionicons;

  const handleDelete = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onDelete?.(file.id);
  };

  const handleShare = () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    shareFile(file);
  };

  return (
    <Pressable
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border, opacity: pressed ? 0.85 : 1 },
      ]}
      onPress={() => onPress?.(file)}
    >
      <View style={[styles.iconWrap, { backgroundColor: bg }]}>
        <IconComponent name={icon as any} size={22} color={color} />
      </View>
      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.foreground }]} numberOfLines={1}>
          {file.name}
        </Text>
        <View style={styles.meta}>
          {file.operation && (
            <View style={[styles.badge, { backgroundColor: colors.muted }]}>
              <Text style={[styles.badgeText, { color: colors.mutedForeground }]}>{file.operation}</Text>
            </View>
          )}
          <Text style={[styles.size, { color: colors.mutedForeground }]}>{file.size}</Text>
          <Text style={[styles.date, { color: colors.mutedForeground }]}>· {formatDate(file.createdAt)}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable onPress={handleShare} style={styles.actionBtn} hitSlop={10}>
          <Ionicons name="share-outline" size={18} color={colors.primary} />
        </Pressable>
        {onDelete && (
          <Pressable onPress={handleDelete} style={styles.actionBtn} hitSlop={10}>
            <Ionicons name="trash-outline" size={17} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  info: {
    flex: 1,
    gap: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  meta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 11,
    fontFamily: "Inter_500Medium",
  },
  size: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  date: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionBtn: {
    padding: 4,
  },
});
