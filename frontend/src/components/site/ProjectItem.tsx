import { techPath } from "@/data/stack";
import type { Project } from "@/data/portfolio";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function ProjectItem({
  project,
  showMeta = false,
  showPreview = false,
  onOpenDemo,
}: {
  project: Project;
  showMeta?: boolean;
  showPreview?: boolean;
  onOpenDemo?: (project: Project) => void;
}) {
  const [peeking, setPeeking] = useState(false);
  const [peekPosition, setPeekPosition] = useState<{ left: number; top: number } | null>(null);
  const triggerRef = useRef<HTMLSpanElement>(null);

  const isSvg = Boolean(project.image?.endsWith(".svg"));

  const openPeek = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const cardWidth = Math.min(340, window.innerWidth - 32);
      const left = Math.max(16, Math.min(rect.left, window.innerWidth - cardWidth - 16));
      const cardHeight = 256;
      const top =
        rect.top - cardHeight - 12 >= 16
          ? rect.top - cardHeight - 12
          : Math.max(16, Math.min(rect.bottom + 12, window.innerHeight - cardHeight - 16));
      setPeekPosition({ left, top });
    }
    setPeeking(true);
  };

  const closePeek = () => {
    setPeeking(false);
    setPeekPosition(null);
  };

  const titleLabel = (
    <>
      {project.title}
      {project.award && <span className="ink-item-badge">&middot; {project.award}</span>}
      {project.inProgress && <span className="ink-item-badge">&middot; in progress</span>}
    </>
  );

  return (
    <article className="ink-item">
      <div className="ink-item-head">
        <h3>
          <span
            ref={triggerRef}
            className={`ink-peek-trigger${peeking ? " is-peeking" : ""}`}
            tabIndex={0}
            onMouseEnter={openPeek}
            onMouseLeave={closePeek}
            onFocus={openPeek}
            onBlur={closePeek}
          >
            <span className="ink-peek-label">{titleLabel}</span>
            <span
              className="ink-peek-card"
              aria-hidden="true"
              style={peekPosition ? { left: peekPosition.left, top: peekPosition.top } : undefined}
            >
              {project.image ? (
                <img
                  src={project.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className={isSvg ? "is-svg" : undefined}
                  style={isSvg ? { backgroundColor: project.tint } : undefined}
                />
              ) : project.video ? (
                <video
                  src={`${project.video}#t=0.1`}
                  muted
                  loop
                  autoPlay={peeking}
                  playsInline
                  preload="metadata"
                />
              ) : (
                <span className="ink-peek-fallback" style={{ backgroundColor: project.tint }}>
                  <strong>{project.title}</strong>
                  <span>{project.shortDescription}</span>
                </span>
              )}
              <span className="ink-peek-meta">
                <span>{project.context}</span>
                <span>{project.dates}</span>
              </span>
            </span>
          </span>
        </h3>
        {showMeta && (
          <span className="ink-item-meta">
            {project.context} &middot; {project.dates}
          </span>
        )}
      </div>

      <div className="ink-tags">
        {project.stack.map((tag) => (
          <Link key={tag} to={techPath(tag)} className="ink-tag">{tag}</Link>
        ))}
      </div>

      <p className="ink-item-desc">{project.summary}</p>

      {showPreview && project.image && (
        <div className="ink-project-preview">
          {project.caseStudy ? (
            <Link to={project.caseStudy}>
              <img
                src={project.image}
                alt={project.title}
                loading="lazy"
                decoding="async"
                className={isSvg ? "is-logo" : undefined}
                style={isSvg ? { backgroundColor: project.tint } : undefined}
              />
            </Link>
          ) : project.live || project.github ? (
            <a href={project.live ?? project.github} {...ext}>
              <img
                src={project.image}
                alt={project.title}
                loading="lazy"
                decoding="async"
                className={isSvg ? "is-logo" : undefined}
                style={isSvg ? { backgroundColor: project.tint } : undefined}
              />
            </a>
          ) : (
            <img
              src={project.image}
              alt={project.title}
              loading="lazy"
              decoding="async"
              className={isSvg ? "is-logo" : undefined}
              style={isSvg ? { backgroundColor: project.tint } : undefined}
            />
          )}
        </div>
      )}

      <p className="ink-item-links">
        {project.caseStudy && (
          <Link to={project.caseStudy} className="ink-link-action">
            case study
          </Link>
        )}
        {project.live && (
          <a href={project.live} {...ext} className="ink-link-action">
            live
          </a>
        )}
        {project.video && onOpenDemo && (
          <button type="button" className="ink-link-action" onClick={() => onOpenDemo(project)}>
            demo
          </button>
        )}
        {project.github && (
          <a href={project.github} {...ext} className="ink-link-action">
            source
          </a>
        )}
      </p>
    </article>
  );
}
