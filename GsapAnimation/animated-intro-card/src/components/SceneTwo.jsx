
import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function SceneTwo({ reducedMotion }) {
  const container = useRef(null);

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const mm = gsap.matchMedia();

    // Desktop Animation
    mm.add("(min-width: 1024px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container.current,
          start: "top top",
          end: "+=1000",
          pin: true,
          scrub: 1,
        },
      });

      tl.to(".motion-shape", {
        rotation: 360,
        scale: 1.5,
        borderRadius: "50%",
      });

      tl.fromTo(
        ".pin-text",
        { opacity: 0.3 },
        { opacity: 1 }
      );
    }, container);

    // Mobile and Tablet Animation
    mm.add("(max-width: 1023px)", () => {
      gsap.from(".motion-shape", {
        y: 40,
        opacity: 0,
        duration: 0.8,

        scrollTrigger: {
          trigger: container.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });
    }, container);

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      className="scene scene-two"
      ref={container}
      id="motion"
    >
      <span className="scene-label">
        SCENE 02
      </span>

      <h2>Keep Moving.</h2>

      <div className="shape-wrapper">
        <div className="motion-shape"></div>
      </div>

      <p className="pin-text">
        Motion makes every experience memorable.
      </p>
    </section>
  );
}

export default SceneTwo;
