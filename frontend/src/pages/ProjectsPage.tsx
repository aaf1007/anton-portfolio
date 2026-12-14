import { Link, useSearchParams } from "react-router-dom";
import Stack from "@/components/site/Stack";
import DemoModal from "@/components/site/DemoModal";
import ProjectItem from "@/components/site/ProjectItem";
import { projects, type Project } from "@/data/portfolio";
import { useState } from "react";

const latestFirst = [...projects].reverse();

type Filter = "all" | "featured" | "case-studies";

export default function ProjectsPage() {
  const [params, setParams] = useSearchParams();
  const tech = params.get("tech") || undefined;
  const filter = params.get("filter") ?? "all";
  function setFilter(value: Filter) {
    const next = new URLSearchParams(params);
    if (value === "all") next.delete("filter");
    else next.set("filter", value);
    setParams(next);
  }
  const matching = latestFirst.filter((project) => !tech || project.stack.includes(tech));
  const [showPreviews, setShowPreviews] = useState(false);
  const [demoProject, setDemoProject] = useState<Project | null>(null);

  const visible = matching.filter((p) => {
    if (filter === "featured") return p.featured;
    if (filter === "case-studies") return Boolean(p.caseStudy);
    return true;
  });

  return (
    <>
      <div className="ink-prose">
        <h2 className="ink-label ink-label--first">Projects</h2>
        <p className="ink-recruiter-sub">
          Things I&rsquo;ve built — hackathon wins, client work, course projects, and late-night side
          projects, newest first.
        </p>

        <Stack selected={tech} />
        {tech && (
          <div className="selected-tech">
            Using {tech} · <Link to="/projects">clear filter</Link>
          </div>
        )}
        <div className="ink-filter-row" role="group" aria-label="Filter projects">
          <button
            type="button"
            className="ink-filter-btn"
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            all ({matching.length})
          </button>
          <button
            type="button"
            className="ink-filter-btn"
            aria-pressed={filter === "featured"}
            onClick={() => setFilter("featured")}
          >
            featured ({matching.filter((p) => p.featured).length})
          </button>
          <button
            type="button"
            className="ink-filter-btn"
            aria-pressed={filter === "case-studies"}
            onClick={() => setFilter("case-studies")}
          >
            case studies ({matching.filter((p) => p.caseStudy).length})
          </button>
          <button
            type="button"
            className="ink-filter-btn"
            style={{ marginLeft: "auto" }}
            aria-pressed={showPreviews}
            onClick={() => setShowPreviews((v) => !v)}
          >
            {showPreviews ? "hide previews" : "show previews"}
          </button>
        </div>

        {!visible.length && (
          <p>
            No matching projects. <Link to="/projects">Show all projects</Link>
          </p>
        )}
        {visible.map((project) => (
          <ProjectItem
            key={project.title}
            project={project}
            showMeta
            showPreview={showPreviews}
            onOpenDemo={setDemoProject}
          />
        ))}
      </div>

      {demoProject?.video && (
        <DemoModal title={demoProject.title} src={demoProject.video} onClose={() => setDemoProject(null)} />
      )}
    </>
  );
}
