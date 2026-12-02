
import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function SceneOne({ reducedMotion }) {
  const container = useRef(null);

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".scene-one-item", {
        y: 60,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power2.out",

        scrollTrigger: {
          trigger: container.current,
          start: "top 75%",
          toggleActions: "play none none reverse",
        },
      });
    }, container);

    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section className="scene scene-one"
      ref={container}
      id="discover"
    >
      <span className="scene-label scene-one-item">
        SCENE 01
      </span>

      <h2 className="scene-one-item">
        Discover.
      </h2>

      <p className="scene-one-item">
        Every great experience starts with an idea.
      </p>

      <div className="story-grid">
        <div className="story-card scene-one-item">
          <h3>01. Design</h3>
          <p>Create beautiful interfaces.</p>
        </div>

        <div className="story-card scene-one-item">
          <h3>02. Develop</h3>
          <p>Build interactive experiences.</p>
        </div>

        <div className="story-card scene-one-item">
          <h3>03. Animate</h3>
          <p>Bring your ideas to life.</p>
        </div>
      </div>
    </section>
  );
}

export default SceneOne;
