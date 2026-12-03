import {
  Modal,
  View,
  Text,
  StyleSheet,
  Pressable,
} from "react-native";

import Animated, {
  FadeInDown,
  useReducedMotion,
} from "react-native-reanimated";

import Button from "./Button";

function ContactModal({ isOpen, onClose }) {
  const reducedMotion = useReducedMotion();

  return (
    <Modal
      visible={isOpen}
      transparent={true}
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>

        <Pressable
          style={StyleSheet.absoluteFillObject}
          onPress={onClose}
          accessibilityLabel="Close contact modal"
        />

        <Animated.View
          entering={
            reducedMotion
              ? undefined
              : FadeInDown.duration(400)
          }
          style={styles.modal}
        >

          <Text style={styles.label}>
            GET IN TOUCH
          </Text>

          <Text style={styles.heading}>
            Let's Work Together.
          </Text>

          <Text style={styles.description}>
            Have a project or an idea?
            Let's connect and build something amazing.
          </Text>

          <Text style={styles.email}>
            your-email@example.com
          </Text>

          <Button onPress={onClose}>
            Close
          </Button>

        </Animated.View>

      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  modal: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#1c251e",
    padding: 25,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#354638",
    gap: 20,
  },

  label: {
    color: "#b5ed78",
    fontSize: 12,
    letterSpacing: 3,
  },

  heading: {
    color: "#ffffff",
    fontSize: 32,
    fontWeight: "bold",
  },

  description: {
    color: "#b8c5ba",
    fontSize: 16,
    lineHeight: 25,
  },

  email: {
    color: "#b5ed78",
    fontSize: 15,
  },
});

export default ContactModal;