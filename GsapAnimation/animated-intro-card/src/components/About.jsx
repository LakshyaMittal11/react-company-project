import Button from "./Button";

function About({ reducedMotion }) {
  function goToHome() {
    document.getElementById("home")?.scrollIntoView({
      behavior: reducedMotion ? "instant" : "smooth",
    });
  }

  return (
    <section className="about" id="about">
      <h2>Built for Modern Experiences</h2>

      <p>
        We combine reusable React components,
        responsive design and smooth GSAP animations
        to create better web experiences.
      </p>

      <Button
        reducedMotion={reducedMotion}
        onClick={goToHome}
      >
        Back to Top ↑
      </Button>
    </section>
  );
}

export default About;