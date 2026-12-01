import FeatureCard from "./FeatureCard";

function Features() {
  const features = [
    {
      id: 1,
      icon: "✦",
      title: "Smooth Animations",
      description: "Powerful animations using GSAP.",
    },
    {
      id: 2,
      icon: "▦",
      title: "Responsive Design",
      description: "Works on mobile, tablet and desktop.",
    },
    {
      id: 3,
      icon: "◇",
      title: "Accessibility",
      description: "Supports reduced motion preferences.",
    },
  ];

  return (
    <section className="features" id="features">
      <h2 className="section-title">
        Powerful Features
      </h2>

      <div className="feature-grid">
        {features.map((feature) => (
          <FeatureCard
            key={feature.id}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
          />
        ))}
      </div>
    </section>
  );
}

export default Features;