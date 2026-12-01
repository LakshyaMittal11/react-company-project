import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP);

function Button({
  children,
  variant = "primary",
  reducedMotion,
  onClick,
}) {
  const buttonRef = useRef(null);

  const { contextSafe } = useGSAP(
    () => {},
    {
      scope: buttonRef,
      dependencies: [reducedMotion],
      revertOnUpdate: true,
    }
  );

  const animateButton = (scale) => {
    if (reducedMotion || !buttonRef.current) return;

    contextSafe(() => {
      gsap.to(buttonRef.current, {
        scale: scale,
        duration: 0.2,
        ease: "power2.out",
        overwrite: "auto",
      });
    })();
  };

  return (
    <button
      ref={buttonRef}
      className={`btn btn-${variant}`}
      onClick={onClick}
      onMouseEnter={() => animateButton(1.08)}
      onMouseLeave={() => animateButton(1)}
      onPointerDown={() => animateButton(0.95)}
      onPointerUp={(e) =>
        animateButton(
          e.pointerType === "mouse" ? 1.08 : 1
        )
      }
      onPointerCancel={() => animateButton(1)}
    >
      {children}
    </button>
  );
}

export default Button;