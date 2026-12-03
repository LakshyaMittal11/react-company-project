import { View, Text, StyleSheet } from "react-native";

import Animated from "react-native-reanimated";

function Portrait({
  imageStyle,
  backgroundStyle,
  foregroundStyle,
  overlayStyle,
}) {
  return (
    <View style={styles.container}>

      <Animated.Text
        style={[styles.backgroundText, backgroundStyle]}
      >
        CREATE
      </Animated.Text>

      <Animated.Image
        source={require("../assets/protrait.jpg")}
        style={[styles.image, imageStyle]}
        resizeMode="contain"
        accessibilityLabel="Developer portrait"
      />

      <Animated.View
        style={[styles.overlay, overlayStyle]}
        pointerEvents="none"
      />

      <Animated.Text
        style={[styles.foregroundText, foregroundStyle]}
      >
        DEVELOPER
      </Animated.Text>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 400,
    aspectRatio: 4 / 5,
    backgroundColor: "#1c251e",
    borderRadius: 24,
    overflow: "hidden",
    alignSelf: "center",
    justifyContent: "center",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  backgroundText: {
    position: "absolute",
    top: 40,
    alignSelf: "center",
    fontSize: 55,
    fontWeight: "bold",
    color: "#354638",
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(181,237,120,0.12)",
  },

  foregroundText: {
    position: "absolute",
    bottom: 25,
    alignSelf: "center",
    fontSize: 28,
    fontWeight: "bold",
    color: "#b5ed78",
    letterSpacing: 3,
  },
});

export default Portrait;