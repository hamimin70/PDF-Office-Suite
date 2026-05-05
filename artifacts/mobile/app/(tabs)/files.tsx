import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo, useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FileCard } from "@/components/FileCard";
import { useFiles } from "@/context/FilesContext";
import { useColors } from "@/hooks/useColors";

const FILE_TYPES = ["All", "PDF", "Word", "Excel", "Image"];

export default function FilesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { files, removeFile, clearAll } = useFiles();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const filtered = useMemo(() => {
    return files.filter((f) => {
      const matchSearch = f.name.toLowerCase().includes(search.toLowerCase());
      const matchType =
        filter === "All" ||
        (filter === "PDF" && f.type === "pdf") ||
        (filter === "Word" && f.type === "word") ||
        (filter === "Excel" && f.type === "excel") ||
        (filter === "Image" && f.type === "image");
      return matchSearch && matchType;
    });
  }, [files, search, filter]);

  const handleClearAll = () => {
    Alert.alert("Clear All Files", "This will remove all file history. Continue?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: () => {
          if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          clearAll();
        },
      },
    ]);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <Text style={[styles.screenTitle, { color: colors.foreground }]}>Files</Text>
        {files.length > 0 && (
          <Pressable onPress={handleClearAll} hitSlop={8}>
            <Ionicons name="trash" size={20} color={colors.primary} />
          </Pressable>
        )}
      </View>

      <View style={[styles.searchWrap, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Ionicons name="search" size={18} color={colors.mutedForeground} />
        <TextInput
          style={[styles.searchInput, { color: colors.foreground }]}
          placeholder="Search files..."
          placeholderTextColor={colors.mutedForeground}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch("")} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.mutedForeground} />
          </Pressable>
        )}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterRow}
      >
        {FILE_TYPES.map((type) => (
          <Pressable
            key={type}
            style={[
              styles.filterChip,
              {
                backgroundColor: filter === type ? colors.primary : colors.card,
                borderColor: filter === type ? colors.primary : colors.border,
              },
            ]}
            onPress={() => setFilter(type)}
          >
            <Text
              style={[
                styles.filterText,
                { color: filter === type ? "#FFF" : colors.mutedForeground },
              ]}
            >
              {type}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {filtered.length === 0 ? (
        <View style={[styles.emptyBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Ionicons name="folder-open-outline" size={48} color={colors.mutedForeground} />
          <Text style={[styles.emptyTitle, { color: colors.foreground }]}>No files found</Text>
          <Text style={[styles.emptyText, { color: colors.mutedForeground }]}>
            {files.length === 0
              ? "Files you process will appear here."
              : "Try adjusting your search or filter."}
          </Text>
        </View>
      ) : (
        <>
          <Text style={[styles.count, { color: colors.mutedForeground }]}>
            {filtered.length} file{filtered.length !== 1 ? "s" : ""}
          </Text>
          {filtered.map((f) => (
            <FileCard key={f.id} file={f} onDelete={removeFile} />
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: "800",
    fontFamily: "Inter_700Bold",
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  filterScroll: {
    marginBottom: 16,
  },
  filterRow: {
    gap: 8,
    paddingRight: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
  },
  filterText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  count: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginBottom: 10,
  },
  emptyBox: {
    padding: 40,
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: "dashed",
    alignItems: "center",
    gap: 10,
    marginTop: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
