import { useState } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import SceneOne from "./components/SceneOne";
import SceneTwo from "./components/SceneTwo";
import SceneThree from "./components/SceneThree";
import Modal from "./components/Modal";
import Footer from "./components/Footer";

import useReducedMotion from "./hooks/useReducedMotion";

import "./App.css";

function App() {
  const [isOpen, setIsOpen] = useState(false);

  const reducedMotion = useReducedMotion();

  return (
    <div className="app">
      <Navbar />

      <main>
        <Hero reducedMotion={reducedMotion} />

        <SceneOne reducedMotion={reducedMotion} />

        <SceneTwo reducedMotion={reducedMotion} />

        <SceneThree
          reducedMotion={reducedMotion}
          onOpen={() => setIsOpen(true)}
        />
      </main>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        reducedMotion={reducedMotion}
      />

      <Footer />
    </div>
  );
}

export default App;