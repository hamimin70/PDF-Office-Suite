import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProgressOverlay } from "@/components/ProgressOverlay";
import { useFiles } from "@/context/FilesContext";
import { useColors } from "@/hooks/useColors";

type EditorMode = "word" | "notes" | "table";

const TABLE_ROWS = 4;
const TABLE_COLS = 3;

export default function EditorScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addFile } = useFiles();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [mode, setMode] = useState<EditorMode>("word");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [tableData, setTableData] = useState<string[][]>(
    Array.from({ length: TABLE_ROWS }, () => Array(TABLE_COLS).fill(""))
  );
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [saved, setSaved] = useState(false);

  const modes: { key: EditorMode; label: string; icon: string }[] = [
    { key: "word", label: "Document", icon: "document-text" },
    { key: "notes", label: "Notes", icon: "create" },
    { key: "table", label: "Table", icon: "grid" },
  ];

  const setCell = (row: number, col: number, val: string) => {
    setTableData((prev) => {
      const next = prev.map((r) => [...r]);
      next[row][col] = val;
      return next;
    });
  };

  const save = async () => {
    if (!title.trim() && !content.trim() && tableData.every((r) => r.every((c) => !c))) {
      return;
    }
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setProcessing(true);
    setDone(false);

    setTimeout(() => {
      setDone(true);
      setTimeout(async () => {
        setProcessing(false);
        const ext = mode === "table" ? ".xlsx" : ".pdf";
        const type = mode === "table" ? "excel" : "pdf";
        await addFile({
          name: (title.trim() || "Untitled") + ext,
          type: type as any,
          size: `${Math.floor(20 + Math.random() * 200)} KB`,
          operation: mode === "table" ? "Spreadsheet" : "Document",
        });
        if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setSaved(true);
      }, 400);
    }, 1800);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[styles.container, { paddingTop: topPad + 8, paddingBottom: Platform.OS === "web" ? 100 : 120 }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topBar}>
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.foreground} />
          </Pressable>
          <Text style={[styles.screenTitle, { color: colors.foreground }]}>Editor</Text>
          <Pressable
            style={[styles.saveBtn, { backgroundColor: saved ? "#22C55E" : colors.primary }]}
            onPress={saved ? undefined : save}
          >
            <Ionicons name={saved ? "checkmark" : "save"} size={18} color="#FFF" />
          </Pressable>
        </View>

        <View style={[styles.modeRow, { backgroundColor: colors.card, borderColor: colors.border }]}>
          {modes.map((m) => (
            <Pressable
              key={m.key}
              style={[
                styles.modeBtn,
                mode === m.key && { backgroundColor: colors.primary },
              ]}
              onPress={() => setMode(m.key)}
            >
              <Ionicons
                name={m.icon as any}
                size={16}
                color={mode === m.key ? "#FFF" : colors.mutedForeground}
              />
              <Text
                style={[
                  styles.modeBtnText,
                  { color: mode === m.key ? "#FFF" : colors.mutedForeground },
                ]}
              >
                {m.label}
              </Text>
            </Pressable>
          ))}
        </View>

        <TextInput
          style={[styles.titleInput, { color: colors.foreground, borderColor: colors.border }]}
          placeholder={mode === "table" ? "Spreadsheet title..." : "Document title..."}
          placeholderTextColor={colors.mutedForeground}
          value={title}
          onChangeText={setTitle}
          returnKeyType="next"
        />

        {mode === "table" ? (
          <View style={[styles.tableWrap, { borderColor: colors.border }]}>
            {tableData.map((row, rIdx) => (
              <View key={rIdx} style={[styles.tableRow, { borderBottomColor: colors.border }]}>
                {row.map((cell, cIdx) => (
                  <TextInput
                    key={cIdx}
                    style={[
                      styles.tableCell,
                      {
                        color: colors.foreground,
                        borderRightColor: colors.border,
                        backgroundColor: rIdx === 0 ? colors.muted : colors.card,
                        fontFamily: rIdx === 0 ? "Inter_600SemiBold" : "Inter_400Regular",
                      },
                    ]}
                    placeholder={rIdx === 0 ? `Col ${cIdx + 1}` : ""}
                    placeholderTextColor={colors.mutedForeground}
                    value={cell}
                    onChangeText={(v) => setCell(rIdx, cIdx, v)}
                  />
                ))}
              </View>
            ))}
          </View>
        ) : (
          <TextInput
            style={[
              styles.contentInput,
              {
                color: colors.foreground,
                borderColor: colors.border,
                backgroundColor: colors.card,
                fontFamily: mode === "word" ? "Inter_400Regular" : "Inter_400Regular",
              },
            ]}
            placeholder={
              mode === "notes"
                ? "Start typing your note here..."
                : "Start typing your document content here..."
            }
            placeholderTextColor={colors.mutedForeground}
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        )}

        {mode === "word" && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.toolbar}
            contentContainerStyle={styles.toolbarContent}
          >
            {[
              { icon: "text", label: "B", style: { fontWeight: "bold" as const } },
              { icon: "italic", label: "I" },
              { icon: "list", label: "List" },
              { icon: "link", label: "Link" },
            ].map((item) => (
              <Pressable
                key={item.label}
                style={[styles.toolbarBtn, { backgroundColor: colors.card, borderColor: colors.border }]}
                onPress={() => {}}
              >
                <Ionicons name={item.icon as any} size={16} color={colors.foreground} />
              </Pressable>
            ))}
          </ScrollView>
        )}
      </ScrollView>

      <ProgressOverlay
        visible={processing}
        title="Saving document..."
        subtitle="Converting to PDF..."
        done={done}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 12,
  },
  backBtn: {
    padding: 4,
  },
  screenTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  saveBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  modeRow: {
    flexDirection: "row",
    padding: 4,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 14,
    gap: 4,
  },
  modeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
  },
  modeBtnText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  titleInput: {
    fontSize: 20,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    borderBottomWidth: 1,
    paddingVertical: 10,
    marginBottom: 12,
  },
  contentInput: {
    minHeight: 300,
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },
  tableWrap: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: "hidden",
    marginBottom: 12,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  tableCell: {
    flex: 1,
    padding: 10,
    fontSize: 13,
    borderRightWidth: 1,
  },
  toolbar: {
    marginBottom: 8,
  },
  toolbarContent: {
    gap: 8,
  },
  toolbarBtn: {
    width: 36,
    height: 36,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
