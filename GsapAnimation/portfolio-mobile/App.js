import { useRef, useState } from "react";

import {
  StyleSheet,
  useWindowDimensions,
} from "react-native";

import {
  SafeAreaProvider,
  SafeAreaView,
} from "react-native-safe-area-context";

import Animated, {
  useSharedValue,
  useAnimatedScrollHandler,
  useReducedMotion,
} from "react-native-reanimated";

import { StatusBar } from "expo-status-bar";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import WowSection from "./components/WowSection";
import About from "./components/About";
import Footer from "./components/Footer";
import ContactModal from "./components/ContactModal";

function Portfolio() {
  const scrollRef = useRef(null);
  const projectsPosition = useRef(0);

  const [isOpen, setIsOpen] = useState(false);

  const scrollY = useSharedValue(0);
  const sectionY = useSharedValue(0);

  const reducedMotion = useReducedMotion();

  const { height } = useWindowDimensions();

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  function handleExplore() {
    scrollRef.current?.scrollTo({
      y: projectsPosition.current,
      animated: !reducedMotion,
    });
  }

  function handleOpen() {
    setIsOpen(true);
  }

  function handleClose() {
    setIsOpen(false);
  }

  return (
    <SafeAreaView style={styles.container}>

      <StatusBar style="light" />

      {/* Navbar */}

      <Navbar onOpen={handleOpen} />

      <Animated.ScrollView
        ref={scrollRef}
        onScroll={scrollHandler}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
      >

        {/* Hero Section */}

        <Hero onExplore={handleExplore} />

        {/* Projects Section */}

        <Projects
          scrollY={scrollY}
          sectionY={sectionY}
          screenHeight={height}
          onLayout={(event) => {
            const y = event.nativeEvent.layout.y;

            projectsPosition.current = y;
            sectionY.value = y;
          }}
        />

        {/* Scroll Parallax Section */}

        <WowSection
          scrollY={scrollY}
          screenHeight={height}
        />

        {/* About Section */}

        <About onOpen={handleOpen} />

        {/* Footer */}

        <Footer />

      </Animated.ScrollView>

      {/* Contact Modal */}

      <ContactModal
        isOpen={isOpen}
        onClose={handleClose}
      />

    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Portfolio />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#101612",
  },
});