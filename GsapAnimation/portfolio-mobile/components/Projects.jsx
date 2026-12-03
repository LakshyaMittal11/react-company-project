import { View, Text, StyleSheet } from "react-native";

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  interpolate,
  Extrapolation,
  useReducedMotion,
} from "react-native-reanimated";

import ProjectCard from "./ProjectCard";

const projects = [
  {
    number: "01",
    title: "PulseBoard",
    description:
      "Incident management and automatic service status recovery system.",
    tech: "React • Node.js • PostgreSQL",
  },
  {
    number: "02",
    title: "ReviewPro",
    description:
      "Fake review and AI-generated content detection system.",
    tech: "Python • Flask • Machine Learning",
  },
  {
    number: "03",
    title: "GSAP Scroll Story",
    description:
      "Interactive scroll animations and creative digital experiences.",
    tech: "React • GSAP • ScrollTrigger",
  },
];

function AnimatedCard({
  project,
  scrollY,
  sectionY,
  screenHeight,
}) {
  const reducedMotion = useReducedMotion();

  const cardY = useSharedValue(0);
  const measured = useSharedValue(false);

  const animatedStyle = useAnimatedStyle(() => {
    if (reducedMotion || !measured.value) {
      return {
        opacity: 1,
        transform: [{ translateY: 0 }],
      };
    }

    const start =
      sectionY.value + cardY.value - screenHeight;

    const end = start + screenHeight * 0.2;

    return {
      opacity: interpolate(
        scrollY.value,
        [start, end],
        [0, 1],
        Extrapolation.CLAMP
      ),

      transform: [
        {
          translateY: interpolate(
            scrollY.value,
            [start, end],
            [60, 0],
            Extrapolation.CLAMP
          ),
        },
      ],
    };
  });

  return (
    <View
      onLayout={(event) => {
        cardY.value = event.nativeEvent.layout.y;
        measured.value = true;
      }}
    >
      <Animated.View style={animatedStyle}>
        <ProjectCard {...project} />
      </Animated.View>
    </View>
  );
}

function Projects({
  scrollY,
  sectionY,
  screenHeight,
  onLayout,
}) {
  return (
    <View style={styles.container} onLayout={onLayout}>

      <Text style={styles.label}>
        MY WORK
      </Text>

      <Text style={styles.heading}>
        Selected Projects
      </Text>

      {projects.map((project) => (
        <AnimatedCard
          key={project.number}
          project={project}
          scrollY={scrollY}
          sectionY={sectionY}
          screenHeight={screenHeight}
        />
      ))}

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingVertical: 50,
    gap: 20,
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
});

export default Projects;