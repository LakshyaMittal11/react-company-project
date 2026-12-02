import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import Button from "./Button";
import Portrait from "./Portrait";

function Hero({ reducedMotion }) {
  const container = useRef(null);

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: {
          duration: 0.8,
          ease: "power2.out",
        },
      });

      tl.from(".hero-tag", {
        y: 30,
        opacity: 0,
      });

      tl.from(".hero-heading", {
        y: 50,
        opacity: 0,
      }, "-=0.4");

      tl.from(".hero-description", {
        y: 30,
        opacity: 0,
      }, "-=0.4");

      tl.from(".hero-buttons", {
        y: 20,
        opacity: 0,
      }, "-=0.3");

      tl.from(".portrait-wrapper", {
        scale: 0.85,
        opacity: 0,
        rotateY: -15,
      }, "-=0.5");

    }, container);

    return () => ctx.revert();
  }, [reducedMotion]);

  function exploreProjects() {
    document.getElementById("projects")?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  return (
    <section
      className="hero"
      id="home"
      ref={container}
    >
      <div className="hero-content">
        <span className="hero-tag">
          HELLO, I'M LAKSHYA MITTAL
        </span>

        <h1 className="hero-heading">
          Creative Developer
          <span> & Designer.</span>
        </h1>

        <p className="hero-description">
          Building interactive digital experiences
          using React.js, GSAP and modern web technologies.
        </p>

        <div className="hero-buttons">
          <Button
            reducedMotion={reducedMotion}
            onClick={exploreProjects}
          >
            Explore My Work ↓
          </Button>
        </div>
      </div>

      <Portrait />
    </section>
  );
}

export default Hero;