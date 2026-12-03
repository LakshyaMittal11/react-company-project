import { View, Text, StyleSheet } from "react-native";

function ProjectCard({ number, title, description, tech }) {
  return (
    <View style={styles.card}>

      <Text style={styles.number}>{number}</Text>

      <Text style={styles.title}>{title}</Text>

      <Text style={styles.description}>
        {description}
      </Text>

      <Text style={styles.tech}>{tech}</Text>

    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#1c251e",
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#354638",
    gap: 15,
  },

  number: {
    color: "#b5ed78",
    fontSize: 16,
  },

  title: {
    color: "#ffffff",
    fontSize: 26,
    fontWeight: "bold",
  },

  description: {
    color: "#b8c5ba",
    fontSize: 16,
    lineHeight: 24,
  },

  tech: {
    color: "#b5ed78",
    fontSize: 13,
    lineHeight: 20,
  },
});

export default ProjectCard;