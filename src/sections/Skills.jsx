const SKILLS = ["HTML", "CSS", "JavaScript", "PHP", "JAVA", "Git", "SQL"];

/**
 * Technical skills grid section.
 */
export default function Skills() {
  return (
    <section id="skills" className="skills hidden">
      <h1>Skills</h1>
      <div className="skills-container">
        {SKILLS.map((skill) => (
          <div className="skill" key={skill}>
            {skill}
          </div>
        ))}
      </div>
    </section>
  );
}
