import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Features from "./components/Features";
import About from "./components/About";
import Footer from "./components/Footer";

import useReducedMotion from "./hooks/useReducedMotion";

import "./App.css";

function App() {
  const reducedMotion = useReducedMotion();

  return (
    <div className="app">
      <Navbar />

      <main>
        <Hero reducedMotion={reducedMotion} />

        <Features />

        <About reducedMotion={reducedMotion} />
      </main>

      <Footer />
    </div>
  );
}

export default App;