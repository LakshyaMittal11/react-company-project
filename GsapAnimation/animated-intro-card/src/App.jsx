import { useState } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Projects from "./components/Projects";
import WowSection from "./components/WowSection";
import About from "./components/About";
import Modal from "./components/Modal";
import Footer from "./components/Footer";

import useReducedMotion from "./hooks/useReducedMotion";

import "./App.css";

function App() {
  const [isOpen, setIsOpen] = useState(false);

  const reducedMotion = useReducedMotion();

  function openModal() {
    setIsOpen(true);
  }

  function closeModal() {
    setIsOpen(false);
  }

  return (
    <div className="app">
      <Navbar onOpen={openModal} />

      <main>
        <Hero reducedMotion={reducedMotion} />

        <Projects reducedMotion={reducedMotion} />

        <WowSection reducedMotion={reducedMotion} />

        <About
          reducedMotion={reducedMotion}
          onOpen={openModal}
        />
      </main>

      <Modal
        isOpen={isOpen}
        onClose={closeModal}
        reducedMotion={reducedMotion}
      />

      <Footer />
    </div>
  );
}

export default App;