import { useRef, useLayoutEffect } from "react";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function CocktailHero({ reducedMotion }) {
  const container = useRef(null);

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const section = container.current;
    const mm = gsap.matchMedia();

    mm.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "+=1800",
            pin: true,
            pinSpacing: true,
            scrub: 1,
            invalidateOnRefresh: true,
            markers: false,
          },
        });

        // Initial position
        gsap.set(".ice-cube", {
          transformOrigin: "50% 50%",
        });

        gsap.set(".water-splash", {
          opacity: 0,
          scaleY: 0,
          transformOrigin: "50% 100%",
        });

        gsap.set(".water-drop", {
          opacity: 0,
        });

        // 1. Content moves upward
        tl.to(
          ".cocktail-content",
          {
            y: -350,
            opacity: 0,
            duration: 3,
            ease: "none",
          },
          0
        );

        // 2. Ice cubes fall into glass
        tl.to(
          ".ice-cube",
          {
            y: 250,
            rotation: 90,
            duration: 1.8,
            stagger: 0.15,
            ease: "power2.in",
          },
          0
        );

        // 3. Water splash
        tl.to(
          ".water-splash",
          {
            opacity: 1,
            scaleY: 1,
            duration: 0.35,
            ease: "power2.out",
          },
          1.7
        );

        // 4. Water droplets move upward
        tl.to(
          ".water-drop",
          {
            opacity: 1,
            y: (index) => -60 - index * 9,
            x: (index) => (index - 5) * 12,
            duration: 0.5,
            ease: "power2.out",
          },
          1.7
        );

        // 5. Splash disappears
        tl.to(
          ".water-splash",
          {
            opacity: 0,
            scaleY: 0.2,
            duration: 0.6,
          },
          2.25
        );

        // 6. Water droplets fall
        tl.to(
          ".water-drop",
          {
            y: 35,
            opacity: 0,
            duration: 0.7,
            ease: "power2.in",
          },
          2.25
        );

        // 7. New content appears
        tl.fromTo(
          ".cocktail-end-content",
          {
            y: 150,
            opacity: 0,
          },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            ease: "power2.out",
          },
          2.5
        );
      },
      section
    );

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      className={`cocktail-section ${
        reducedMotion ? "cocktail-reduced" : ""
      }`}
      ref={container}
    >
      {/* Starting content */}

      <div className="cocktail-content">
        <span>THE PERFECT DRINK</span>

        <h1>MOJITO</h1>

        <p>Freshness in every sip.</p>
      </div>

      {/* Ending content */}

      <div className="cocktail-end-content">
        <h2>PURE REFRESHMENT.</h2>

        <p>Crafted to perfection.</p>
      </div>

      {/* Fixed Glass */}

      <div className="cocktail-glass">
        <svg
          viewBox="0 0 400 500"
          role="img"
          aria-label="Mojito glass with falling ice and water splash"
        >
          <defs>
            <linearGradient id="glassGradient">
              <stop
                offset="0%"
                stopColor="#ffffff"
                stopOpacity="0.25"
              />

              <stop
                offset="50%"
                stopColor="#ffffff"
                stopOpacity="0.03"
              />

              <stop
                offset="100%"
                stopColor="#ffffff"
                stopOpacity="0.25"
              />
            </linearGradient>

            <linearGradient
              id="waterGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop
                offset="0%"
                stopColor="#c8e890"
                stopOpacity="0.85"
              />

              <stop
                offset="100%"
                stopColor="#52752d"
              />
            </linearGradient>

            <linearGradient id="iceGradient">
              <stop
                offset="0%"
                stopColor="#ffffff"
                stopOpacity="0.95"
              />

              <stop
                offset="100%"
                stopColor="#a5d8db"
                stopOpacity="0.65"
              />
            </linearGradient>

            <clipPath id="glassClip">
              <path
                d="M115 220 L135 445
                   Q200 470 265 445
                   L285 220 Z"
              />
            </clipPath>
          </defs>

          {/* Glass shadow */}

          <ellipse
            cx="200"
            cy="470"
            rx="95"
            ry="12"
            fill="#000000"
            opacity="0.4"
          />

          {/* Glass body */}

          <path
            d="M115 220 L135 445
               Q200 470 265 445
               L285 220 Z"
            fill="url(#glassGradient)"
            stroke="#d8f5df"
            strokeWidth="2"
          />

          {/* Water inside glass */}

          <g clipPath="url(#glassClip)">
            <path
              d="M110 320
                 Q155 305 200 320
                 Q245 335 290 320
                 L280 470
                 L120 470 Z"
              fill="url(#waterGradient)"
            />

            {/* Lime */}

            <circle
              cx="170"
              cy="410"
              r="30"
              fill="#94bd42"
              stroke="#d9f0a4"
              strokeWidth="5"
            />

            <path
              d="M140 410 H200
                 M170 380 V440
                 M149 389 L191 431
                 M149 431 L191 389"
              stroke="#d9f0a4"
              strokeWidth="2"
            />

            {/* Mint leaf */}

            <path
              d="M225 425
                 Q185 365 245 355
                 Q275 400 225 425"
              fill="#39833b"
            />

            {/* Bubbles */}

            {Array.from({ length: 12 }, (_, i) => (
              <circle
                key={i}
                cx={145 + ((i * 23) % 110)}
                cy={335 + ((i * 17) % 100)}
                r={2 + (i % 3)}
                fill="#ffffff"
                opacity="0.35"
              />
            ))}
          </g>

          {/* Falling ice cubes */}

          {[0, 1, 2].map((index) => (
            <g className="ice-cube" key={index}>
              <rect
                x={135 + index * 45}
                y={65 + index * 15}
                width="38"
                height="38"
                rx="7"
                fill="url(#iceGradient)"
                stroke="#ffffff"
                strokeWidth="2"
              />

              <path
                d={`M${142 + index * 45}
                    ${95 + index * 15}
                    v-23 h23`}
                fill="none"
                stroke="#ffffff"
                strokeWidth="2"
                opacity="0.8"
              />
            </g>
          ))}

          {/* Water splash */}

          <path
            className="water-splash"
            d="M125 320
               Q80 245 110 205
               Q135 300 160 275
               Q185 230 200 185
               Q215 250 235 275
               Q265 300 290 205
               Q320 250 275 320
               Q200 350 125 320 Z"
            fill="#d6f3ba"
            stroke="#efffe0"
            strokeWidth="2"
            opacity="0"
          />

          {/* Water droplets */}

          {Array.from({ length: 11 }, (_, i) => (
            <ellipse
              key={i}
              className="water-drop"
              cx={150 + i * 10}
              cy="300"
              rx={3 + (i % 3)}
              ry={6 + (i % 4)}
              fill="#d6f3ba"
              opacity="0"
            />
          ))}

          {/* Glass top */}

          <ellipse
            cx="200"
            cy="220"
            rx="85"
            ry="12"
            fill="none"
            stroke="#e5f5e7"
            strokeWidth="2"
          />

          {/* Glass reflection */}

          <path
            d="M125 240 L145 435"
            stroke="#ffffff"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.3"
          />
        </svg>
      </div>

      <p className="cocktail-scroll-text">
        SCROLL TO EXPERIENCE
      </p>
    </section>
  );
}

export default CocktailHero;