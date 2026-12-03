import { View, Text, Pressable, StyleSheet } from "react-native";

function Navbar({ onOpen }) {
  return (
    <View style={styles.navbar}>

      <Text style={styles.logo}>
        Portfolio.
      </Text>

      <Pressable
        style={styles.contact}
        onPress={onOpen}
        accessibilityRole="button"
      >
        <Text style={styles.contactText}>
          Contact
        </Text>
      </Pressable>

    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 20,
  },

  logo: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#b5ed78",
  },

  contact: {
    borderWidth: 1,
    borderColor: "#b5ed78",
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },

  contactText: {
    color: "#b5ed78",
    fontWeight: "bold",
  },
});

export default Navbar;