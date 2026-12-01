
// Select button
const button = document.querySelector("#heroBtn");

// Create GSAP Timeline
const tl = gsap.timeline({
    defaults: {
        duration: 0.8,
        ease: "power2.out"
    }
});

// Navbar animation
tl.from(".navbar", {
    y: -50,
    opacity: 0
});

// Hero intro animation
tl.from(".hero-item", {
    y: 50,
    opacity: 0,
    stagger: 0.2
});

// Button entry animation
tl.fromTo("#heroBtn",
    {
        scale: 0,
        opacity: 0
    },
    {
        scale: 1,
        opacity: 1
    }
);

// Button Hover
button.addEventListener("mouseenter", () => {
    gsap.to(button, {
        scale: 1.1,
        backgroundColor: "#d0ffa1",
        duration: 0.3,
        overwrite: "auto"
    });
});

// Button Mouse Leave
button.addEventListener("mouseleave", () => {
    gsap.to(button, {
        scale: 1,
        backgroundColor: "#b5ed78",
        duration: 0.3,
        overwrite: "auto"
    });
});

// Button Press
button.addEventListener("pointerdown", () => {
    gsap.to(button, {
        scale: 0.93,
        duration: 0.1,
        overwrite: "auto"
    });
});

// Button Release
button.addEventListener("pointerup", (event) => {
    gsap.to(button, {
        scale: event.pointerType === "mouse" ? 1.1 : 1,
        duration: 0.2,
        overwrite: "auto"
    });
});

// Button Press Cancel
button.addEventListener("pointercancel", () => {
    gsap.to(button, {
        scale: 1,
        backgroundColor: "#b5ed78",
        duration: 0.2,
        overwrite: "auto"
    });
});
