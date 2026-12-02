
import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function SceneThree({ reducedMotion, onOpen }) {
  const container = useRef(null);

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: {
          duration: 0.8,
          ease: "power2.out",
        },

        scrollTrigger: {
          trigger: container.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });

      tl.from(".scene-three-title", {
        y: 50,
        opacity: 0,
      });

      tl.from(".scene-three-description", {
        y: 30,
        opacity: 0,
      }, "-=0.4");

      tl.from(".scene-three-btn", {
        scale: 0.8,
        opacity: 0,
      }, "-=0.3");

    }, container);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      className="scene scene-three"
      ref={container}
      id="create"
    >
      <span className="scene-label">
        SCENE 03
      </span>

      <h2 className="scene-three-title">
        Create.
      </h2>

      <p className="scene-three-description">
        Ready to build something amazing?
      </p>

      <button
        className="story-btn scene-three-btn"
        onClick={onOpen}
      >
        Get Started →
      </button>
    </section>
  );
}

export default SceneThree;
