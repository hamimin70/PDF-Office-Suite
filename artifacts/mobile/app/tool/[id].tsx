import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProgressOverlay } from "@/components/ProgressOverlay";
import { useFiles, FileType } from "@/context/FilesContext";
import { useColors } from "@/hooks/useColors";
import { PDF_TOOLS, CONVERTER_TOOLS } from "../(tabs)/tools";

const ALL_TOOLS = [...PDF_TOOLS, ...CONVERTER_TOOLS];

function getToolMeta(id: string) {
  return ALL_TOOLS.find((t) => t.id === id);
}

function getOutputType(id: string): FileType {
  if (["pdf-to-word"].includes(id)) return "word";
  if (["pdf-to-excel", "excel-to-pdf"].includes(id)) return "excel";
  if (["pdf-to-image", "png-to-jpg", "image-to-pdf"].includes(id)) return "image";
  return "pdf";
}

function getAcceptLabel(id: string): string {
  if (["pdf-to-word", "pdf-to-excel", "pdf-to-image", "split", "compress", "protect", "unlock", "annotate", "sign", "merge"].includes(id)) return "Select PDF file(s)";
  if (["word-to-pdf"].includes(id)) return "Select Word document";
  if (["excel-to-pdf"].includes(id)) return "Select Excel file";
  if (["ppt-to-pdf"].includes(id)) return "Select PowerPoint file";
  if (["image-to-pdf", "png-to-jpg", "create"].includes(id)) return "Select image(s)";
  return "Select file";
}

function getOutputLabel(id: string): string {
  if (["pdf-to-word"].includes(id)) return "output.docx";
  if (["pdf-to-excel"].includes(id)) return "output.xlsx";
  if (["pdf-to-image", "png-to-jpg"].includes(id)) return "output_image.jpg";
  if (["word-to-pdf", "excel-to-pdf", "ppt-to-pdf", "merge", "split", "compress", "protect", "unlock", "create", "image-to-pdf"].includes(id)) return "output.pdf";
  return "output.pdf";
}

interface PickedFile {
  name: string;
  uri: string;
  size: string;
}

export default function ToolScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addFile } = useFiles();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const tool = getToolMeta(id ?? "");
  const [pickedFiles, setPickedFiles] = useState<PickedFile[]>([]);
  const [password, setPassword] = useState("");
  const [pages, setPages] = useState("");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [processTitle, setProcessTitle] = useState("");
  const [complete, setComplete] = useState(false);
  const [savedFileName, setSavedFileName] = useState("");
  const [savedFileSize, setSavedFileSize] = useState("");
  const [savedFileUri, setSavedFileUri] = useState<string | undefined>(undefined);

  if (!tool) {
    return (
      <View style={[styles.notFound, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground }}>Tool not found</Text>
      </View>
    );
  }

  const IconComponent =
    tool.iconFamily === "MaterialCommunityIcons" ? MaterialCommunityIcons : Ionicons;

  const pickFile = async () => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const useCamera = ["create", "image-to-pdf", "png-to-jpg"].includes(id ?? "");
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsMultipleSelection: id === "merge" || id === "create" || id === "image-to-pdf",
      quality: 0.9,
      mediaTypes: useCamera ? ImagePicker.MediaTypeOptions.Images : ImagePicker.MediaTypeOptions.All,
    });

    if (!result.canceled) {
      const files = result.assets.map((a, i) => ({
        name: a.fileName ?? `file_${i + 1}${a.uri.split(".").pop() ? "." + a.uri.split(".").pop() : ""}`,
        uri: a.uri,
        size: `${Math.floor((a.fileSize ?? 500000) / 1024)} KB`,
      }));
      setPickedFiles((prev) => [...prev, ...files].slice(0, 10));
    }
  };

  const removePickedFile = (idx: number) => {
    setPickedFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const process = async () => {
    if (pickedFiles.length === 0) {
      Alert.alert("No File Selected", "Please select at least one file to process.");
      return;
    }
    if (id === "protect" && password.length < 4) {
      Alert.alert("Password Required", "Please enter a password (minimum 4 characters).");
      return;
    }
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    setProcessTitle(`Processing with ${tool.title}...`);
    setProcessing(true);
    setDone(false);

    const delay = 1500 + Math.random() * 1500;
    setTimeout(() => {
      setDone(true);
      setTimeout(async () => {
        setProcessing(false);
        const outputType = getOutputType(id ?? "");
        const outputName = getOutputLabel(id ?? "");
        const fileSize = `${Math.floor(100 + Math.random() * 900)} KB`;
        const fileUri = pickedFiles[0]?.uri;
        await addFile({
          name: outputName,
          type: outputType,
          size: fileSize,
          operation: tool.title,
          uri: fileUri,
        });
        setSavedFileName(outputName);
        setSavedFileSize(fileSize);
        setSavedFileUri(fileUri);
        if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        setComplete(true);
      }, 500);
    }, delay);
  };

  const needsPassword = id === "protect" || id === "unlock";
  const needsPages = id === "split";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { paddingTop: topPad + 8, paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <Pressable style={styles.backBtn} onPress={() => router.back()}>
        <Ionicons name="chevron-back" size={24} color={colors.foreground} />
      </Pressable>

      <View style={[styles.header, { borderColor: colors.border }]}>
        <LinearGradient
          colors={[tool.bgColor, tool.bgColor.replace("0.12", "0.2")]}
          style={styles.headerIcon}
        >
          <IconComponent name={tool.icon as any} size={32} color={tool.color} />
        </LinearGradient>
        <Text style={[styles.title, { color: colors.foreground }]}>{tool.title}</Text>
        <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{tool.subtitle}</Text>
      </View>

      <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Select Files</Text>
        <Text style={[styles.sectionSub, { color: colors.mutedForeground }]}>{getAcceptLabel(id ?? "")}</Text>

        <Pressable
          style={[styles.dropZone, { borderColor: colors.border, backgroundColor: colors.muted }]}
          onPress={pickFile}
        >
          <Ionicons name="cloud-upload-outline" size={36} color={colors.primary} />
          <Text style={[styles.dropText, { color: colors.foreground }]}>Tap to browse files</Text>
          <Text style={[styles.dropSub, { color: colors.mutedForeground }]}>
            {id === "merge" || id === "create" ? "Multiple files supported" : "Select one file"}
          </Text>
        </Pressable>

        {pickedFiles.map((f, i) => (
          <View key={i} style={[styles.fileRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
            <Ionicons name="document-attach" size={20} color={colors.primary} />
            <Text style={[styles.fileName, { color: colors.foreground }]} numberOfLines={1}>{f.name}</Text>
            <Text style={[styles.fileSize, { color: colors.mutedForeground }]}>{f.size}</Text>
            <Pressable onPress={() => removePickedFile(i)} hitSlop={10}>
              <Ionicons name="close" size={18} color={colors.mutedForeground} />
            </Pressable>
          </View>
        ))}
      </View>

      {needsPassword && (
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            {id === "protect" ? "Set Password" : "Enter Password"}
          </Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]}
            placeholder={id === "protect" ? "Enter new password" : "Enter PDF password"}
            placeholderTextColor={colors.mutedForeground}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
        </View>
      )}

      {needsPages && (
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>Pages to Extract</Text>
          <TextInput
            style={[styles.input, { color: colors.foreground, borderColor: colors.border, backgroundColor: colors.background }]}
            placeholder="e.g. 1-3, 5, 7-9"
            placeholderTextColor={colors.mutedForeground}
            value={pages}
            onChangeText={setPages}
            keyboardType="default"
          />
          <Text style={[styles.inputHint, { color: colors.mutedForeground }]}>
            Specify page ranges to extract as separate PDF files
          </Text>
        </View>
      )}

      {complete ? (
        <View style={[styles.successBox, { backgroundColor: "#22C55E15", borderColor: "#22C55E" }]}>
          <Ionicons name="checkmark-circle" size={28} color="#22C55E" />
          <View style={{ flex: 1 }}>
            <Text style={[styles.successTitle, { color: "#22C55E" }]}>Processing Complete!</Text>
            <Text style={[styles.successSub, { color: colors.mutedForeground }]} numberOfLines={1}>
              {savedFileName} · {savedFileSize}
            </Text>
          </View>
          <View style={styles.successBtns}>
            <Pressable
              style={[styles.successIconBtn, { backgroundColor: colors.primary }]}
              onPress={async () => {
                if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                if (Platform.OS === "web") {
                  Alert.alert("Download", `Open on your phone to download "${savedFileName}".`);
                  return;
                }
                try {
                  await Share.share(
                    { title: savedFileName, message: `File: ${savedFileName} (${savedFileSize})`, url: savedFileUri },
                    { dialogTitle: `Share ${savedFileName}` }
                  );
                } catch {}
              }}
              hitSlop={6}
            >
              <Ionicons name="share-outline" size={16} color="#FFF" />
            </Pressable>
            <Pressable onPress={() => router.push("/(tabs)/files")} hitSlop={8}>
              <Text style={{ color: "#22C55E", fontFamily: "Inter_600SemiBold", fontSize: 13 }}>Files</Text>
            </Pressable>
          </View>
        </View>
      ) : (
        <Pressable
          style={({ pressed }) => [
            styles.processBtn,
            { backgroundColor: colors.primary, opacity: pressed ? 0.85 : 1 },
          ]}
          onPress={process}
        >
          <IconComponent name={tool.icon as any} size={20} color="#FFF" />
          <Text style={styles.processBtnText}>{tool.title}</Text>
        </Pressable>
      )}

      <ProgressOverlay
        visible={processing}
        title={processTitle}
        subtitle="Please wait..."
        done={done}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
  },
  notFound: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  backBtn: {
    marginBottom: 12,
    alignSelf: "flex-start",
    padding: 4,
  },
  header: {
    alignItems: "center",
    paddingVertical: 24,
    borderRadius: 20,
    marginBottom: 20,
    gap: 8,
  },
  headerIcon: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  section: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
    gap: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  sectionSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  dropZone: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderRadius: 14,
    padding: 28,
    alignItems: "center",
    gap: 8,
  },
  dropText: {
    fontSize: 15,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  dropSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  fileRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  fileName: {
    flex: 1,
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  fileSize: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  inputHint: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  processBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    padding: 16,
    borderRadius: 16,
    marginTop: 4,
  },
  processBtnText: {
    color: "#FFF",
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  successBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 4,
  },
  successTitle: {
    fontSize: 15,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  successSub: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  successBtns: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  successIconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
});
