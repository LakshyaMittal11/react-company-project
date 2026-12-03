import { View, Text, StyleSheet } from "react-native";

import Animated, {
  FadeInUp,
  FadeInDown,
  useReducedMotion,
} from "react-native-reanimated";

import Button from "./Button";
import Portrait from "./Portrait";

function Hero({ onExplore }) {
  const reducedMotion = useReducedMotion();

  return (
    <View style={styles.hero}>

      <Animated.Text
        entering={
          reducedMotion
            ? undefined
            : FadeInUp.duration(600)
        }
        style={styles.tag}
      >
        HELLO, I'M LAKSHYA MITTAL
      </Animated.Text>

      <Animated.Text
        entering={
          reducedMotion
            ? undefined
            : FadeInUp.delay(200).duration(800)
        }
        style={styles.heading}
      >
        Creative Developer
        <Text style={styles.highlight}>
          {" "}& Designer.
        </Text>
      </Animated.Text>

      <Animated.Text
        entering={
          reducedMotion
            ? undefined
            : FadeInUp.delay(400).duration(800)
        }
        style={styles.description}
      >
        Building interactive digital experiences
        using React and modern web technologies.
      </Animated.Text>

      <Animated.View
        entering={
          reducedMotion
            ? undefined
            : FadeInUp.delay(600).duration(800)
        }
      >
        <Button onPress={onExplore}>
          Explore My Work ↓
        </Button>
      </Animated.View>

      <Animated.View
        entering={
          reducedMotion
            ? undefined
            : FadeInDown.delay(800).duration(1000)
        }
      >
        <Portrait />
      </Animated.View>

    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    padding: 20,
    gap: 25,
  },

  tag: {
    color: "#b5ed78",
    fontSize: 12,
    letterSpacing: 2,
    fontWeight: "bold",
  },

  heading: {
    fontSize: 42,
    fontWeight: "bold",
    color: "#ffffff",
  },

  highlight: {
    color: "#b5ed78",
  },

  description: {
    fontSize: 17,
    lineHeight: 27,
    color: "#b8c5ba",
  },
});

export default Hero;