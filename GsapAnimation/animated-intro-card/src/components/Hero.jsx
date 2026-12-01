
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Button from "./Button";

gsap.registerPlugin(useGSAP);

function Hero({ reducedMotion }) {
  const container = useRef(null);

  useGSAP(
    () => {
      if (reducedMotion) return;

      const tl = gsap.timeline({
        defaults: {
          duration: 0.8,
          ease: "power2.out",
        },
      });

      // Tag animation
      tl.from(".hero-tag", {
        y: 30,
        opacity: 0,
      });

      // Heading animation
      tl.from(
        ".hero-heading",
        {
          y: 50,
          opacity: 0,
        },
        "-=0.4"
      );

      // Description animation
      tl.from(
        ".hero-description",
        {
          y: 30,
          opacity: 0,
        },
        "-=0.4"
      );

      // Buttons animation
      tl.from(
        ".hero-buttons",
        {
          y: 20,
          opacity: 0,
        },
        "-=0.3"
      );
    },
    {
      scope: container,
      dependencies: [reducedMotion],
      revertOnUpdate: true,
    }
  );

  function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  return (
    <section className="hero" id="home" ref={container}>
      <span className="hero-tag">
        DESIGN WITHOUT LIMITS
      </span>

      <h1 className="hero-heading">
        Build Experiences
        <br />
        <span>That Move.</span>
      </h1>

      <p className="hero-description">
        Create beautiful, responsive and interactive
        web experiences with React and GSAP.
      </p>

      <div className="hero-buttons">
        <Button
          reducedMotion={reducedMotion}
          onClick={() => scrollToSection("features")}
        >
          Get Started →
        </Button>

        <Button
          variant="secondary"
          reducedMotion={reducedMotion}
          onClick={() => scrollToSection("about")}
        >
          Learn More
        </Button>
      </div>
    </section>
  );
}

export default Hero;
