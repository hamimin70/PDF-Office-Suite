import { Ionicons } from "@expo/vector-icons";
import React, { useEffect } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  withSequence,
  withDelay,
  interpolate,
} from "react-native-reanimated";
import { useColors } from "@/hooks/useColors";

interface ProgressOverlayProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  done?: boolean;
}

export function ProgressOverlay({ visible, title, subtitle, done }: ProgressOverlayProps) {
  const colors = useColors();
  const rotation = useSharedValue(0);
  const progress = useSharedValue(0);
  const checkScale = useSharedValue(0);

  useEffect(() => {
    if (visible && !done) {
      rotation.value = withRepeat(
        withTiming(360, { duration: 900, easing: Easing.linear }),
        -1
      );
      progress.value = withTiming(0.85, { duration: 2000 });
    }
    if (done) {
      progress.value = withTiming(1, { duration: 300 });
      checkScale.value = withDelay(200, withSpring(1, { damping: 8, stiffness: 120 }));
    }
  }, [visible, done]);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%` as any,
  }));

  const checkStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkScale.value }],
  }));

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {!done ? (
            <Animated.View style={spinStyle}>
              <Ionicons name="reload-circle" size={48} color={colors.primary} />
            </Animated.View>
          ) : (
            <Animated.View style={[styles.checkCircle, { backgroundColor: "#22C55E" }, checkStyle]}>
              <Ionicons name="checkmark" size={28} color="#FFF" />
            </Animated.View>
          )}
          <Text style={[styles.title, { color: colors.foreground }]}>{done ? "Done!" : title}</Text>
          {subtitle && !done && (
            <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>{subtitle}</Text>
          )}
          {!done && (
            <View style={[styles.progressBg, { backgroundColor: colors.muted }]}>
              <Animated.View style={[styles.progressFill, { backgroundColor: colors.primary }, progressStyle]} />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

// need this import for the withSpring used above
import { withSpring } from "react-native-reanimated";

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  card: {
    width: "100%",
    maxWidth: 300,
    borderRadius: 20,
    padding: 32,
    alignItems: "center",
    gap: 14,
  },
  checkCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
  progressBg: {
    width: "100%",
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: 6,
    borderRadius: 3,
  },
});
