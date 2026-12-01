import { useState } from "react";
import Navbar from "./components/Navbar";
import IntroCard from "./components/IntroCard";
import "./App.css";

function App() {
  const [reducedMotion, setReducedMotion] = useState(
    () => window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
  );

  return (
    <div className="app">
      <Navbar
        reducedMotion={reducedMotion}
        setReducedMotion={setReducedMotion}
      />

      <IntroCard reducedMotion={reducedMotion} />
    </div>
  );
}

export default App;