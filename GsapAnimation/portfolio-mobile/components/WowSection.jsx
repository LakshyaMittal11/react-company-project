import { View, Text, StyleSheet } from "react-native";

import {
  useSharedValue,
  useAnimatedStyle,
  useDerivedValue,
  interpolate,
  Extrapolation,
  useReducedMotion,
} from "react-native-reanimated";

import Portrait from "./Portrait";

function WowSection({ scrollY, screenHeight }) {
  const sectionY = useSharedValue(0);
  const measured = useSharedValue(false);

  const reducedMotion = useReducedMotion();

  const progress = useDerivedValue(() => {
    if (reducedMotion || !measured.value) {
      return 0;
    }

    return interpolate(
      scrollY.value,
      [
        sectionY.value - screenHeight,
        sectionY.value + screenHeight * 0.3,
      ],
      [0, 1],
      Extrapolation.CLAMP
    );
  });

  // Background text animation
  const backgroundStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: -progress.value * 40,
      },
    ],
  }));

  // Portrait animation
  const imageStyle = useAnimatedStyle(() => ({
    transform: [
      { perspective: 1000 },
      { translateY: -progress.value * 20 },
      { scale: 1 + progress.value * 0.15 },
      { rotateY: `${progress.value * 20}deg` },
      { rotateX: `${progress.value * 8}deg` },
    ],
  }));

  // Foreground text animation
  const foregroundStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: -progress.value * 70,
      },
    ],
  }));

  // Lighting animation
  const overlayStyle = useAnimatedStyle(() => ({
    opacity: 0.2 + progress.value * 0.8,
  }));

  return (
    <View
      style={styles.container}
      onLayout={(event) => {
        sectionY.value = event.nativeEvent.layout.y;
        measured.value = true;
      }}
    >

      <Text style={styles.label}>
        SCROLL EXPERIENCE
      </Text>

      <Text style={styles.heading}>
        Ideas Into Reality.
      </Text>

      <Portrait
        imageStyle={imageStyle}
        backgroundStyle={backgroundStyle}
        foregroundStyle={foregroundStyle}
        overlayStyle={overlayStyle}
      />

      <Text style={styles.description}>
        Scroll to experience the motion.
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingVertical: 70,
    gap: 25,
    backgroundColor: "#151e17",
  },

  label: {
    color: "#b5ed78",
    fontSize: 13,
    letterSpacing: 3,
    textAlign: "center",
  },

  heading: {
    color: "#ffffff",
    fontSize: 38,
    fontWeight: "bold",
    textAlign: "center",
  },

  description: {
    color: "#b8c5ba",
    fontSize: 16,
    textAlign: "center",
  },
});

export default WowSection;