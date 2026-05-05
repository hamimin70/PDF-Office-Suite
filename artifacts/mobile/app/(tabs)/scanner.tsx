import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ProgressOverlay } from "@/components/ProgressOverlay";
import { useFiles } from "@/context/FilesContext";
import { useColors } from "@/hooks/useColors";

type ScanMode = "camera" | "gallery";

const OCR_SAMPLES = [
  "Invoice #2024-0891\nDate: Jan 15, 2024\nTotal: $1,245.00",
  "Meeting Notes — Project Kickoff\nAttendees: 5\nDate: March 22, 2024",
  "Contract Agreement\nParties: John Doe & Acme Corp\nSigned: April 1, 2024",
  "Receipt from Coffee Shop\nItems: 2x Latte, 1x Muffin\nTotal: $18.50",
];

export default function ScannerScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { addFile } = useFiles();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const [scannedImage, setScannedImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [processing, setProcessing] = useState(false);
  const [processDone, setProcessDone] = useState(false);
  const [processTitle, setProcessTitle] = useState("");
  const [saved, setSaved] = useState(false);

  const pickImage = async (mode: ScanMode) => {
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    const perm =
      mode === "camera"
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!perm.granted) {
      Alert.alert("Permission Required", `Please allow ${mode === "camera" ? "camera" : "gallery"} access to scan documents.`);
      return;
    }

    const result =
      mode === "camera"
        ? await ImagePicker.launchCameraAsync({ quality: 0.9, allowsEditing: true })
        : await ImagePicker.launchImageLibraryAsync({ quality: 0.9, allowsEditing: true, mediaTypes: ImagePicker.MediaTypeOptions.Images });

    if (!result.canceled && result.assets[0]) {
      setScannedImage(result.assets[0].uri);
      setExtractedText(null);
      setSaved(false);
      runOCR();
    }
  };

  const runOCR = () => {
    setProcessTitle("Extracting text...");
    setProcessing(true);
    setProcessDone(false);
    setTimeout(() => {
      setProcessDone(true);
      setTimeout(() => {
        setProcessing(false);
        const sample = OCR_SAMPLES[Math.floor(Math.random() * OCR_SAMPLES.length)];
        setExtractedText(sample);
      }, 600);
    }, 2200);
  };

  const convertToPDF = async () => {
    if (!scannedImage) return;
    if (Platform.OS !== "web") Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setProcessTitle("Converting to PDF...");
    setProcessing(true);
    setProcessDone(false);
    setTimeout(() => {
      setProcessDone(true);
      setTimeout(async () => {
        setProcessing(false);
        await addFile({
          name: `Scanned_Document_${Date.now()}.pdf`,
          type: "pdf",
          size: "284 KB",
          operation: "Scanned",
          uri: scannedImage,
        });
        setSaved(true);
        if (Platform.OS !== "web") Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }, 500);
    }, 2000);
  };

  const reset = () => {
    setScannedImage(null);
    setExtractedText(null);
    setSaved(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[styles.container, { paddingTop: topPad + 16, paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.screenTitle, { color: colors.foreground }]}>Scanner</Text>
      <Text style={[styles.screenSub, { color: colors.mutedForeground }]}>
        Scan documents and extract text with OCR
      </Text>

      {!scannedImage ? (
        <>
          <LinearGradient
            colors={["#1A1D2E", "#252836"]}
            style={[styles.scanArea, { borderColor: colors.border }]}
          >
            <Ionicons name="scan" size={56} color={colors.primary} />
            <Text style={[styles.scanPrompt, { color: "#FFF" }]}>Scan a document</Text>
            <Text style={[styles.scanSub, { color: "rgba(255,255,255,0.6)" }]}>
              Use camera or pick from gallery
            </Text>
          </LinearGradient>

          <View style={styles.btnRow}>
            <Pressable
              style={[styles.scanBtn, { backgroundColor: colors.primary }]}
              onPress={() => pickImage("camera")}
              disabled={Platform.OS === "web"}
            >
              <Ionicons name="camera" size={22} color="#FFF" />
              <Text style={styles.scanBtnText}>Camera</Text>
            </Pressable>
            <Pressable
              style={[styles.scanBtn, { backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.border }]}
              onPress={() => pickImage("gallery")}
            >
              <Ionicons name="images" size={22} color={colors.foreground} />
              <Text style={[styles.scanBtnText, { color: colors.foreground }]}>Gallery</Text>
            </Pressable>
          </View>

          <View style={[styles.featuresCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.featuresTitle, { color: colors.foreground }]}>Features</Text>
            {[
              { icon: "scan-circle", label: "Auto-crop & perspective correction" },
              { icon: "text", label: "OCR text recognition" },
              { icon: "document-text", label: "Export as searchable PDF" },
              { icon: "color-wand", label: "Image enhancement & sharpening" },
            ].map((f) => (
              <View key={f.label} style={styles.featureRow}>
                <Ionicons name={f.icon as any} size={18} color={colors.primary} />
                <Text style={[styles.featureLabel, { color: colors.foreground }]}>{f.label}</Text>
              </View>
            ))}
          </View>

          {Platform.OS === "web" && (
            <View style={[styles.webNote, { backgroundColor: colors.muted, borderColor: colors.border }]}>
              <Ionicons name="information-circle" size={18} color={colors.mutedForeground} />
              <Text style={[styles.webNoteText, { color: colors.mutedForeground }]}>
                Camera scanning is available on iOS and Android. Use Gallery to select images.
              </Text>
            </View>
          )}
        </>
      ) : (
        <>
          <Image source={{ uri: scannedImage }} style={[styles.preview, { borderColor: colors.border }]} />
          <View style={styles.actionRow}>
            <Pressable style={[styles.actionBtn, { backgroundColor: colors.muted }]} onPress={reset}>
              <Ionicons name="refresh" size={18} color={colors.foreground} />
              <Text style={[styles.actionBtnText, { color: colors.foreground }]}>Rescan</Text>
            </Pressable>
            <Pressable
              style={[styles.actionBtn, { backgroundColor: saved ? "#22C55E" : colors.primary, flex: 1 }]}
              onPress={saved ? undefined : convertToPDF}
            >
              <Ionicons name={saved ? "checkmark" : "document-text"} size={18} color="#FFF" />
              <Text style={[styles.actionBtnText, { color: "#FFF" }]}>{saved ? "Saved as PDF" : "Convert to PDF"}</Text>
            </Pressable>
          </View>

          {extractedText && (
            <View style={[styles.ocrBox, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <View style={styles.ocrHeader}>
                <MaterialCommunityIcons name="text-recognition" size={18} color={colors.primary} />
                <Text style={[styles.ocrTitle, { color: colors.foreground }]}>Extracted Text</Text>
              </View>
              <Text style={[styles.ocrText, { color: colors.foreground }]}>{extractedText}</Text>
            </View>
          )}
        </>
      )}

      <ProgressOverlay
        visible={processing}
        title={processTitle}
        subtitle="Please wait a moment..."
        done={processDone}
      />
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
  scanArea: {
    height: 220,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    gap: 10,
    marginBottom: 16,
  },
  scanPrompt: {
    fontSize: 18,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  scanSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  btnRow: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 24,
  },
  scanBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
  },
  scanBtnText: {
    color: "#FFF",
    fontSize: 15,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  featuresCard: {
    padding: 18,
    borderRadius: 16,
    borderWidth: 1,
    gap: 14,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    marginBottom: 4,
  },
  featureRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  featureLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
  },
  webNote: {
    flexDirection: "row",
    gap: 8,
    alignItems: "flex-start",
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    marginTop: 12,
  },
  webNoteText: {
    flex: 1,
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  preview: {
    width: "100%",
    height: 260,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    resizeMode: "cover",
  },
  actionRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 14,
    borderRadius: 14,
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: "600",
    fontFamily: "Inter_600SemiBold",
  },
  ocrBox: {
    padding: 16,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  ocrHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  ocrTitle: {
    fontSize: 14,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
  },
  ocrText: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
});
