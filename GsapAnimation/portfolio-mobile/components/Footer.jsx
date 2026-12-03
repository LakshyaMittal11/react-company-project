import { View, Text, StyleSheet } from "react-native";

function Footer() {
  return (
    <View style={styles.footer}>

      <Text style={styles.logo}>
        Portfolio.
      </Text>

      <Text style={styles.text}>
        Designed & Developed by Lakshya Mittal
      </Text>

      <Text style={styles.copyright}>
        © {new Date().getFullYear()} All rights reserved.
      </Text>

    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    padding: 30,
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "#354638",
    gap: 15,
  },

  logo: {
    color: "#b5ed78",
    fontSize: 25,
    fontWeight: "bold",
  },

  text: {
    color: "#b8c5ba",
    fontSize: 14,
    textAlign: "center",
  },

  copyright: {
    color: "#87978a",
    fontSize: 12,
    textAlign: "center",
  },
});

export default Footer;