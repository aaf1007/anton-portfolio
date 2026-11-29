import { projects } from "@/data/portfolio";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router-dom";
import "./case-study.css";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function useProject() {
  const { pathname } = useLocation();
  return projects.find((p) => p.caseStudy === pathname);
}

/** Long-form case study shell in the Ink editorial style. */
export function CaseStudy({ children }: { children: ReactNode }) {
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (!zoom) return;
    const frame = requestAnimationFrame(() => setShown(true));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setShown(false);
    window.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
    };
  }, [zoom]);

  return (
    <article
      className="cs"
      onClick={(e) => {
        const img = (e.target as HTMLElement).closest<HTMLImageElement>("img.cs-expandable");
        if (img) setZoom({ src: img.currentSrc || img.src, alt: img.alt });
      }}
    >
      {children}
      {zoom &&
        createPortal(
          <div
            className={`cs-lightbox${shown ? " is-visible" : ""}`}
            role="dialog"
            aria-label={zoom.alt || "Image"}
            onClick={() => setShown(false)}
            onTransitionEnd={() => !shown && setZoom(null)}
          >
            <img src={zoom.src} alt={zoom.alt} />
          </div>,
          document.body,
        )}
    </article>
  );
}

/** Quiet left-margin TOC rail on wide screens. */
function Rail() {
  const [items, setItems] = useState<{ id: string; label: string }[]>([]);
  const [active, setActive] = useState("");
  const locked = useRef(false);
  const lockTimer = useRef(0);

  useEffect(() => {
    const sections = [...document.querySelectorAll<HTMLElement>("[data-toc]")];
    const frame = requestAnimationFrame(() =>
      setItems(sections.map((el) => ({ id: el.id, label: el.dataset.toc! }))),
    );
    const mark = (id: string) => {
      setActive(id);
      sections.forEach((s) => s.classList.toggle("is-active", s.id === id));
    };
    const update = () => {
      if (locked.current) return;
      const line = window.innerHeight * 0.55;
      let id = sections[0]?.id ?? "";
      for (const s of sections) if (s.getBoundingClientRect().top <= line) id = s.id;
      if (id) mark(id);
    };
    const onLock = (e: Event) => mark((e as CustomEvent<string>).detail);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener("cs-jump", onLock);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("cs-jump", onLock);
      sections.forEach((s) => s.classList.remove("is-active"));
    };
  }, []);

  const jump = (id: string) => {
    window.dispatchEvent(new CustomEvent("cs-jump", { detail: id }));
    locked.current = true;
    window.clearTimeout(lockTimer.current);
    const release = () => {
      locked.current = false;
      window.clearTimeout(lockTimer.current);
      window.removeEventListener("wheel", release);
      window.removeEventListener("touchmove", release);
      window.removeEventListener("keydown", release);
    };
    window.addEventListener("wheel", release, { passive: true });
    window.addEventListener("touchmove", release, { passive: true });
    window.addEventListener("keydown", release);
    lockTimer.current = window.setTimeout(release, 1200);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (items.length === 0) return null;

  return (
    <aside className="cs-rail" aria-label="Case study sections">
      <p className="cs-rail-title">on this page</p>
      <nav className="cs-rail-nav">
        {items.map((it) => (
          <a
            key={it.id}
            href={`#${it.id}`}
            className={`cs-rail-link${active === it.id ? " is-active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              jump(it.id);
            }}
          >
            {it.label}
          </a>
        ))}
      </nav>
    </aside>
  );
}

/** Back link, title, subtle meta row, and hero screenshot. */
export function Hero({ src, alt, title }: { src: string; alt: string; title: string }) {
  const project = useProject();

  return (
    <>
      {createPortal(<Rail />, document.body)}
      <div className="cs-top">
        <Link to="/projects" className="cs-back">
          &larr; projects
        </Link>
        {project && (
          <p className="cs-meta-line">
            <span>{project.dates}</span>
            <span>&middot;</span>
            <span>{project.context}</span>
            {project.award && (
              <>
                <span>&middot;</span>
                <span className="cs-meta-award">{project.award}</span>
              </>
            )}
          </p>
        )}
        <h1 className="cs-title">{project?.title ?? title}</h1>
        {project && (
          <div className="cs-head-sub">
            <div className="ink-tags">
              {project.stack.map((t) => (
                <span key={t} className="ink-tag">
                  {t}
                </span>
              ))}
            </div>
            {(project.live || project.github) && (
              <div className="cs-head-links">
                {project.live && (
                  <a href={project.live} {...ext} className="ink-link-action">
                    live
                  </a>
                )}
                {project.github && (
                  <a href={project.github} {...ext} className="ink-link-action">
                    source
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="cs-hero-media">
        <img src={src} alt={alt} className="cs-expandable" />
      </div>
    </>
  );
}

function Chapter({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <section id={id} data-toc={label.toLowerCase()} className="cs-section">
      <h2 className="ink-label">{label}</h2>
      <div className="cs-body-wrap">{children}</div>
    </section>
  );
}

export function Intro({
  meta,
  children,
}: {
  meta: { label: string; value: string }[];
  children: ReactNode;
}) {
  return (
    <Chapter id="tldr" label="tl;dr">
      <div className="cs-prose">{children}</div>
      <dl className="cs-meta">
        {meta.map((m) => (
          <div key={m.label} className="cs-meta-row">
            <dt>{m.label}</dt>
            <dd>{m.value}</dd>
          </div>
        ))}
      </dl>
    </Chapter>
  );
}

export function Lede({ children }: { children: ReactNode }) {
  return <p className="cs-lede">{children}</p>;
}

export function Section({
  eyebrow,
  heading,
  children,
}: {
  eyebrow: string;
  heading?: string;
  children: ReactNode;
}) {
  const label = eyebrow.toLowerCase();
  return (
    <Chapter id={slug(eyebrow)} label={label}>
      {heading && <h3 className="cs-h2">{heading}</h3>}
      {children}
    </Chapter>
  );
}

export function Beat({ title, body }: { title: string; body: ReactNode; glyph?: string }) {
  return (
    <div className="cs-note">
      <p className="cs-note-title">{title}</p>
      <p className="cs-note-body">{body}</p>
    </div>
  );
}

export function Card({
  title,
  tone = "default",
  children,
}: {
  title: string;
  tone?: "default" | "muted";
  children: ReactNode;
}) {
  return (
    <div className={tone === "muted" ? "cs-note cs-note--muted" : "cs-note"}>
      <p className="cs-note-title">{title}</p>
      <div className="cs-note-body">{children}</div>
    </div>
  );
}

export function Feature({
  number,
  title,
  body,
  image,
  alt,
}: {
  number: number;
  title: string;
  body: ReactNode;
  image: string;
  alt: string;
  reverse?: boolean;
}) {
  return (
    <div className="cs-step">
      <span className="cs-step-num">{String(number).padStart(2, "0")}</span>
      <div className="cs-step-body">
        <h4 className="cs-h3">{title}</h4>
        <p className="cs-text">{body}</p>
        <img src={image} alt={alt} loading="lazy" className="cs-image cs-expandable" />
      </div>
    </div>
  );
}

export function Bridge({ children }: { children: ReactNode }) {
  return <p className="cs-bridge">{children}</p>;
}

export function Reflection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="cs-learning">
      <h4 className="cs-h3">{title}</h4>
      <p className="cs-text">{children}</p>
    </div>
  );
}

export function ImpactList({ items }: { items: string[] }) {
  return (
    <ul className="cs-impact">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function BackLink() {
  const project = useProject();
  const studies = projects.filter((p) => p.caseStudy).reverse();
  const at = studies.findIndex((p) => p === project);
  const next = [1, 2]
    .map((k) => studies[(at + k) % studies.length])
    .filter((p) => p && p !== project);

  return (
    <>
      <p className="cs-thanks">Thanks for reading.</p>
      {next.length > 0 && (
        <section aria-labelledby="up-next">
          <div className="ink-label-row">
            <h2 id="up-next" className="ink-label">
              Up next
            </h2>
            <Link to="/projects" className="ink-label-more">
              all projects &rarr;
            </Link>
          </div>
          <ul className="ink-posts">
            {next.map((p) => (
              <li key={p.title}>
                <span className="ink-post-date">{p.dates}</span>
                <Link to={p.caseStudy!}>{p.title} &mdash; {p.shortDescription}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
