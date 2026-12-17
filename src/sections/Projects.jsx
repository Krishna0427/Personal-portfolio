const PROJECTS = [
  {
    title: "Portfolio Website",
    description: "Personal portfolio built using HTML, CSS and JavaScript."
  },
  {
    title: "Coffee Shop",
    description: "A website of coffee shop tasks using JavaScript."
  },
  {
    title: "Weather App",
    description: "Weather application using API integration."
  }
];

/**
 * Portfolio projects showcase section.
 */
export default function Projects() {
  return (
    <section id="projects" className="projects hidden">
      <h1>Projects</h1>
      <div className="projects-container">
        {PROJECTS.map((project) => (
          <div className="project" key={project.title}>
            <h3>{project.title}</h3>
            <p>{project.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
