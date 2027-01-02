import { Calendar, CircleDot, FileText, Maximize2, SquareArrowOutUpRight, X } from "lucide-react";
import { Dialog, HoverCard } from "radix-ui";
import { useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { projects, type Project } from "@/data/portfolio";
import { technologies } from "@/data/stack";
import { projectPage, usePreference } from "@/lib/workspace";
import DatabaseToolbar from "./DatabaseToolbar";
import ProjectItem from "../site/ProjectItem";
import { PageActions, PageTools } from "./PageActions";
import { useWorkspace } from "./state";

const newest = [...projects].reverse();
const featured = newest.filter((p) => p.featured);
const categories = [...new Set(newest.map((p) => p.category))].sort();

const filters = { all: "All", featured: "Featured", "case-studies": "Case studies" };

function inCollection(project: Project, filter: string): boolean {
  if (filter === "featured") return !!project.featured;
  if (filter === "case-studies") return !!project.caseStudy;
  return true;
}

function Cover({ project }: { project: Project }) {
  return (
    <div className="project-cover" style={project.imageFit ? { backgroundColor: project.tint } : undefined}>
      {project.screenshots ? (
        <div className="project-screens">
          {project.screenshots.map(({ src }) => (
            <img key={src} src={src} alt="" loading="lazy" />
          ))}
        </div>
      ) : project.image ? (
        <img src={project.image} alt="" loading="lazy" style={{ objectFit: project.imageFit }} />
      ) : project.video ? (
        <video
          src={project.video + "#t=0.1"}
          muted
          loop
          playsInline
          preload="metadata"
          onMouseEnter={(e) => {
            if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
              void e.currentTarget.play().catch(() => {});
          }}
          onMouseLeave={(e) => e.currentTarget.pause()}
        />
      ) : null}
    </div>
  );
}

type Preview = { project: Project; key: string; trigger: HTMLAnchorElement };

function Peek({ preview, side, close }: { preview: Preview; side: boolean; close: () => void }) {
  const { project, trigger } = preview;
  const page = projectPage(project);
  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="peek-shade" data-side={side}>
          <Dialog.Content
            className="peek"
            aria-describedby={undefined}
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              if (trigger.isConnected) trigger.focus({ preventScroll: true });
            }}
          >
            <div className="peek-toolbar">
              <Link className="tool" to={page.path} title="Open as full page" aria-label="Open as full page">
                <Maximize2 />
              </Link>
              <PageTools page={page} />
              <Dialog.Close className="tool" aria-label="Close preview">
                <X />
              </Dialog.Close>
            </div>
            <div className="peek-body">
              <Dialog.Title>{project.title}</Dialog.Title>
              <ProjectItem project={project} />
            </div>
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function Projects({ compact = false }: { compact?: boolean }) {
  const [params, setParams] = useSearchParams();
  const { visit } = useWorkspace();
  const location = useLocation();
  const [peek, setPeek] = useState<Preview>();
  const [preference, setView] = usePreference(compact ? "featured-view" : "projects-view", "Gallery");
  const view = preference === "List" || preference === "Table" ? preference : "Gallery";
  const [previews, setPreviews] = usePreference("previews", true);
  const [alphabetical, setAlphabetical] = useState(false);
  const [search, setSearch] = useState<string>();
  const [localFilters, setLocalFilters] = useState(() => new URLSearchParams());
  const active = compact ? localFilters : params;
  const tech = active.get("tech");
  const category = active.get("category");
  const status = active.get("status");
  const filter = active.get("filter") ?? "all";
  const matching = (compact ? featured : newest).filter(
    (p) =>
      (!tech || p.stack.includes(tech)) &&
      (!category || p.category === category) &&
      (!status || (p.inProgress ? "active" : "completed") === status) &&
      (!search ||
        [p.title, ...(p.aliases ?? []), p.shortDescription, ...p.stack]
          .join(" ")
          .toLowerCase()
          .includes(search.trim().toLowerCase())),
  );
  const visible = matching.filter((p) => inCollection(p, filter));
  if (alphabetical) visible.sort((a, b) => a.title.localeCompare(b.title));

  function update(name?: string, value?: string) {
    const next = new URLSearchParams(name ? active : undefined);
    if (name && value) next.set(name, value);
    else if (name) next.delete(name);
    if (compact) setLocalFilters(next);
    else setParams(next);
  }

  function item(project: Project) {
    const page = projectPage(project);
    const label = (
      <span className="project-name">
        <FileText />
        {project.title}
      </span>
    );
    return (
      <div className="project-entry" key={project.title}>
        <PageActions page={page}>
          <Link
            className="project-open"
            to={page.path}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)
                return;
              event.preventDefault();
              visit(page.path);
              setPeek({ project, key: location.key, trigger: event.currentTarget });
            }}
          >
            {view === "Gallery" && previews && <Cover project={project} />}
            {view === "Gallery" ? (
              label
            ) : (
              <HoverCard.Root openDelay={300}>
                <HoverCard.Trigger asChild>{label}</HoverCard.Trigger>
                <HoverCard.Portal>
                  <HoverCard.Content className="hover-project" collisionPadding={12}>
                    {(project.image || project.video || project.screenshots) && <Cover project={project} />}
                    {project.shortDescription}
                  </HoverCard.Content>
                </HoverCard.Portal>
              </HoverCard.Root>
            )}
            {view === "List" && <span className="project-summary">{project.shortDescription}</span>}
            <span className="project-category">
              <span className="chip" data-tag={project.category}>
                {project.category}
              </span>
            </span>
            {view === "Table" && (
              <>
                <span>{project.inProgress ? "In progress" : "Completed"}</span>
                <span>{project.dates}</span>
              </>
            )}
          </Link>
        </PageActions>
        <PageActions page={page} />
      </div>
    );
  }

  return (
    <div className="database">
      <DatabaseToolbar
        subject="project"
        view={view}
        setView={setView}
        search={search}
        setSearch={setSearch}
        alphabetical={alphabetical}
        setAlphabetical={setAlphabetical}
        filtered={!!(tech || category || status)}
        filters={
          <>
            <label>
              Technology
              <select value={tech ?? ""} onChange={(e) => update("tech", e.target.value)}>
                <option value="">Any</option>
                {technologies.map((t) => (
                  <option key={t.name}>{t.name}</option>
                ))}
              </select>
            </label>
            <label>
              Category
              <select value={category ?? ""} onChange={(e) => update("category", e.target.value)}>
                <option value="">Any</option>
                {categories.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select value={status ?? ""} onChange={(e) => update("status", e.target.value)}>
                <option value="">Any</option>
                <option value="active">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>
            <button onClick={() => update()}>Clear filters</button>
          </>
        }
      >
        {compact && (
          <Link className="db-primary" to="/projects" aria-label="All projects">
            <span>All projects</span>
            <SquareArrowOutUpRight />
          </Link>
        )}
        {!compact && view === "Gallery" && (
          <button className="preview-option" onClick={() => setPreviews(!previews)}>
            {previews ? "Hide previews" : "Show previews"}
          </button>
        )}
      </DatabaseToolbar>
      {!compact && (
        <div className="view-tabs project-filters" role="group" aria-label="Project collection">
          {Object.entries(filters).map(([value, label]) => (
            <button
              key={value}
              aria-pressed={filter === value}
              onClick={() => update("filter", value === "all" ? "" : value)}
            >
              {label} ({matching.filter((p) => inCollection(p, value)).length})
            </button>
          ))}
        </div>
      )}
      {(tech || category || status) && (
        <button className="clear-filters" onClick={() => update()}>
          {[tech, category, status].filter(Boolean).join(" · ")} <X size={14} /> Clear filters
        </button>
      )}
      {visible.length ? (
        <div className="db-scroll">
          <div
            className={
              view === "List" ? "project-list" : view === "Table" ? "project-table" : "project-gallery"
            }
          >
            {view === "Table" && (
              <div className="project-columns">
                <span>Aa Name</span>
                <span>Category</span>
                <span>
                  <CircleDot /> Status
                </span>
                <span>
                  <Calendar /> Dates
                </span>
              </div>
            )}
            {visible.map(item)}
            {compact && view === "Gallery" && (
              <Link className="more-projects" to="/projects">
                ↗ All {projects.length} projects
              </Link>
            )}
          </div>
        </div>
      ) : (
        <p>
          No matching projects.{" "}
          <button
            className="ink-link-action"
            onClick={() => {
              update();
              setSearch(undefined);
            }}
          >
            Reset search and filters
          </button>
        </p>
      )}
      {peek?.key === location.key && (
        <Peek preview={peek} side={view !== "Gallery"} close={() => setPeek(undefined)} />
      )}
    </div>
  );
}
