import { View, Text, StyleSheet } from "react-native";

import Button from "./Button";

function About({ onOpen }) {
  return (
    <View style={styles.container}>

      <Text style={styles.label}>
        ABOUT ME
      </Text>

      <Text style={styles.heading}>
        Passionate About Development.
      </Text>

      <Text style={styles.description}>
        I am a developer interested in building
        responsive websites, mobile applications,
        and interactive digital experiences.
      </Text>

      <Text style={styles.description}>
        I work with React, React Native, Node.js,
        JavaScript and modern animation libraries.
      </Text>

      <Button onPress={onOpen}>
        Contact Me
      </Button>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingVertical: 60,
    gap: 25,
  },

  label: {
    color: "#b5ed78",
    fontSize: 13,
    letterSpacing: 3,
  },

  heading: {
    color: "#ffffff",
    fontSize: 36,
    fontWeight: "bold",
  },

  description: {
    color: "#b8c5ba",
    fontSize: 17,
    lineHeight: 28,
  },
});

export default About;