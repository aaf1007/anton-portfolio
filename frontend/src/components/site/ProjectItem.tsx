import { useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, CircleDot, Code2, List, Tag } from "lucide-react";
import type { Project } from "@/data/portfolio";
import { techPath } from "@/data/stack";
import DemoModal from "./DemoModal";

export default function ProjectItem({ project }: { project: Project }) {
  const [demo, setDemo] = useState(false);
  return (
    <article className="project-detail">
      <ProjectProperties project={project} />
      <p>{project.summary}</p>
      <div className="ink-item-links">
        {project.caseStudy && <Link to={project.caseStudy}>Read case study</Link>}
        {project.live && (
          <a href={project.live} target="_blank" rel="noreferrer">
            Live project ↗
          </a>
        )}
        {project.video && (
          <button className="ink-link-action" onClick={() => setDemo(true)}>
            Play demo
          </button>
        )}
        {project.github && (
          <a href={project.github} target="_blank" rel="noreferrer">
            Source ↗
          </a>
        )}
      </div>
      {project.screenshots && (
        <div className="project-screens">
          {project.screenshots.map(({ src, alt }) => (
            <a key={src} href={src} target="_blank" rel="noreferrer">
              <img src={src} alt={alt} />
            </a>
          ))}
        </div>
      )}
      {project.image && (
        <div className="ink-project-preview">
          <a
            href={project.caseStudy ?? project.live ?? project.github ?? project.image}
            target="_blank"
            rel="noreferrer"
          >
            <img
              src={project.image}
              alt={project.title}
              className={project.image.endsWith(".svg") ? "is-logo" : undefined}
              style={{ backgroundColor: project.tint, objectFit: project.imageFit }}
            />
          </a>
        </div>
      )}
      {demo && project.video && (
        <DemoModal src={project.video} title={project.title} onClose={() => setDemo(false)} />
      )}
    </article>
  );
}

export function ProjectProperties({ project }: { project: Project }) {
  return (
    <dl className="project-properties">
      <dt>
        <Calendar />
        Dates
      </dt>
      <dd>{project.dates}</dd>
      <dt>
        <CircleDot />
        Status
      </dt>
      <dd>{project.inProgress ? "In progress" : "Completed"}</dd>
      <dt>
        <Tag />
        Category
      </dt>
      <dd>
        {project.category} · {project.context}
      </dd>
      <dt>
        <Code2 />
        Stack
      </dt>
      <dd>
        {project.stack.map((tag) => (
          <Link key={tag} className="ink-tag" to={techPath(tag)}>
            {tag}
          </Link>
        ))}
      </dd>
      {project.award && (
        <>
          <dt>
            <List />
            Award
          </dt>
          <dd>{project.award}</dd>
        </>
      )}
    </dl>
  );
}
