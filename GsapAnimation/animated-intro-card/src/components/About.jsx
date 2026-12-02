import Button from "./Button";

function About({ reducedMotion, onOpen }) {
  return (
    <section className="about" id="about">
      <span className="section-label">
        ABOUT ME
      </span>

      <h2>Let's Build Something Amazing.</h2>

      <p>
        I am a developer passionate about building
        responsive, interactive and user-friendly
        web applications.
      </p>

      <Button
        reducedMotion={reducedMotion}
        onClick={onOpen}
      >
        Contact Me ↗
      </Button>
    </section>
  );
}

export default About;