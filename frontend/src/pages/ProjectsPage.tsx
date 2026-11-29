import DemoModal from "@/components/site/DemoModal";
import ProjectItem from "@/components/site/ProjectItem";
import { projects, type Project } from "@/data/portfolio";
import { useState } from "react";

const latestFirst = [...projects].reverse();

type Filter = "all" | "featured" | "case-studies";

export default function ProjectsPage() {
  const [filter, setFilter] = useState<Filter>("all");
  const [showPreviews, setShowPreviews] = useState(false);
  const [demoProject, setDemoProject] = useState<Project | null>(null);

  const visible = latestFirst.filter((p) => {
    if (filter === "featured") return p.featured;
    if (filter === "case-studies") return Boolean(p.caseStudy);
    return true;
  });

  return (
    <>
      <div className="ink-prose">
        <h2 className="ink-label ink-label--first">Projects</h2>
        <p className="ink-recruiter-sub">
          Things I&rsquo;ve built — hackathon wins, client work, course projects, and late-night side projects, newest
          first.
        </p>

        <div className="ink-filter-row" role="group" aria-label="Filter projects">
          <button
            type="button"
            className="ink-filter-btn"
            aria-pressed={filter === "all"}
            onClick={() => setFilter("all")}
          >
            all ({latestFirst.length})
          </button>
          <button
            type="button"
            className="ink-filter-btn"
            aria-pressed={filter === "featured"}
            onClick={() => setFilter("featured")}
          >
            featured ({latestFirst.filter((p) => p.featured).length})
          </button>
          <button
            type="button"
            className="ink-filter-btn"
            aria-pressed={filter === "case-studies"}
            onClick={() => setFilter("case-studies")}
          >
            case studies ({latestFirst.filter((p) => p.caseStudy).length})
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
        <DemoModal
          title={demoProject.title}
          src={demoProject.video}
          onClose={() => setDemoProject(null)}
        />
      )}
    </>
  );
}
