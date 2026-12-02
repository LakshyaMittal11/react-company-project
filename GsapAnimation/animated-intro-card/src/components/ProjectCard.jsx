function ProjectCard({ number, title, description, tech }) {
  return (
    <article className="project-card">
      <span className="project-number">
        {number}
      </span>

      <h3>{title}</h3>

      <p>{description}</p>

      <div className="tech-stack">
        {tech.map((item) => (
          <span key={item}>{item}</span>
        ))}
      </div>
    </article>
  );
}

export default ProjectCard;