import { Pressable, Text, StyleSheet } from "react-native";

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  useReducedMotion,
} from "react-native-reanimated";

function Button({ children, onPress }) {
  const scale = useSharedValue(1);
  const reducedMotion = useReducedMotion();

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        style={styles.button}
        onPress={onPress}
        onPressIn={() => {
          if (!reducedMotion) {
            scale.value = withTiming(0.95);
          }
        }}
        onPressOut={() => {
          scale.value = withTiming(1);
        }}
        accessibilityRole="button"
      >
        <Text style={styles.text}>{children}</Text>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#b5ed78",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 10,
    alignItems: "center",
  },

  text: {
    color: "#101612",
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default Button;