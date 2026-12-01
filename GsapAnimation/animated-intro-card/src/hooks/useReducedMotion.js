import { useState, useEffect } from "react";

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(
    () =>
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
  );

  useEffect(() => {
    const media = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    function handleChange(event) {
      setReducedMotion(event.matches);
    }

    media.addEventListener("change", handleChange);

    return () => {
      media.removeEventListener("change", handleChange);
    };
  }, []);

  return reducedMotion;
}

export default useReducedMotion;