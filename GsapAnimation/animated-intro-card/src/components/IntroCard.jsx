
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function IntroCard({ reducedMotion }) {
  const container = useRef(null);
  const button = useRef(null);

  const { contextSafe } = useGSAP(
    () => {
      if (reducedMotion) {
        return;
      }

      const tl = gsap.timeline({
        defaults: {
          duration: 0.8,
          ease: "power2.out",
        },
      });

      // Card entry
      tl.from(".intro-card", {
        y: 50,
        opacity: 0,
        scale: 0.95,
      });

      // Text entry
      tl.from(
        ".intro-item",
        {
          y: 30,
          opacity: 0,
          stagger: 0.15,
        },
        "-=0.3"
      );

      // Button entry
      tl.fromTo(
        button.current,
        {
          scale: 0,
          opacity: 0,
        },
        {
          scale: 1,
          opacity: 1,
        }
      );

      // Technology tags
      tl.from(".tag", {
        y: 20,
        opacity: 0,
        stagger: 0.1,
      });
    },
    {
      scope: container,
      dependencies: [reducedMotion],
      revertOnUpdate: true,
    }
  );

  // Button micro interactions
 const animateButton = (scale) => {
  if (reducedMotion || !button.current) return;

  contextSafe(() => {
    gsap.to(button.current, {
      scale: scale,
      duration: 0.2,
      ease: "power2.out",
      overwrite: "auto",
    });
  })();
};

  return (
    <main className="hero" ref={container}>
      <div className="intro-card">

        <span className="subtitle intro-item">
          WELCOME TO MOTION
        </span>

        <h1 className="intro-item">
          Design. Animate.
          <br />
          <span>Inspire.</span>
        </h1>

        <p className="intro-item">
          Build beautiful digital experiences
          with React and GSAP.
        </p>

        <button
          ref={button}
          className="hero-btn"
          onMouseEnter={() => animateButton(1.08)}
          onMouseLeave={() => animateButton(1)}
          onPointerDown={() => animateButton(0.94)}
          onPointerUp={(e) =>
            animateButton(
              e.pointerType === "mouse" ? 1.08 : 1
            )
          }
          onPointerCancel={() => animateButton(1)}
        >
          Get Started →
        </button>

        <div className="tags">
          <span className="tag">React.js</span>
          <span className="tag">GSAP</span>
          <span className="tag">Responsive</span>
        </div>

      </div>
    </main>
  );
}

export default IntroCard;
