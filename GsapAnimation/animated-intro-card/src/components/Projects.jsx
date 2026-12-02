import { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ProjectCard from "./ProjectCard";

gsap.registerPlugin(ScrollTrigger);

function Projects({ reducedMotion }) {
  const container = useRef(null);

  const projects = [
    {
      number: "01",
      title: "PulseBoard",
      description:
        "Incident management and service status monitoring system.",
      tech: ["React", "Express", "PostgreSQL"],
    },
    {
      number: "02",
      title: "ReviewPro",
      description:
        "Machine learning based fake review and AI content detection.",
      tech: ["Python", "Flask", "Machine Learning"],
    },
    {
      number: "03",
      title: "GSAP Scroll Story",
      description:
        "Interactive website with scroll animations and pinning.",
      tech: ["React", "GSAP", "ScrollTrigger"],
    },
  ];

  useLayoutEffect(() => {
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.from(".project-card", {
        y: 70,
        opacity: 0,
        duration: 0.8,
        stagger: 0.2,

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
    <section
      className="projects"
      id="projects"
      ref={container}
    >
      <span className="section-label">
        MY WORK
      </span>

      <h2>Selected Projects.</h2>

      <div className="project-grid">
        {projects.map((project) => (
          <ProjectCard
            key={project.number}
            {...project}
          />
        ))}
      </div>
    </section>
  );
}

export default Projects;