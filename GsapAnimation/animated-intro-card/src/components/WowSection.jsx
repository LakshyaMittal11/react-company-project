import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Portrait from "./Portrait";

gsap.registerPlugin(ScrollTrigger);

function WowSection({ reducedMotion }) {
  const container = useRef(null);

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const section = container.current;
    const mm = gsap.matchMedia();

    // Desktop animation
    mm.add("(min-width: 1024px)", () => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "+=1200",
          pin: true,
          pinSpacing: true,
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to(".portrait-background", {
        y: -80,
        ease: "none",
      }, 0);

      tl.to(".portrait-image", {
        y: -30,
        scale: 1.15,
        rotateY: 20,
        rotateX: 8,
        ease: "none",
      }, 0);

      tl.to(".portrait-foreground", {
        y: -120,
        ease: "none",
      }, 0);

      tl.to(".light-overlay", {
        opacity: 1,
        x: 40,
        ease: "none",
      }, 0);

    }, section);

    // Mobile simplified animation
    mm.add("(width < 1024px)", () => {
      gsap.from(".portrait-wrapper", {
        y: 30,
        opacity: 0,
        duration: 0.8,

        scrollTrigger: {
          trigger: section,
          start: "top 80%",
        },
      });
    }, section);

    ScrollTrigger.refresh();

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      className="wow-section"
      ref={container}
    >
      <span className="section-label">
        SCROLL EXPERIENCE
      </span>

      <h2>Ideas Into Reality.</h2>

      <Portrait />

      <p>Scroll to experience the motion.</p>
    </section>
  );
}

export default WowSection;