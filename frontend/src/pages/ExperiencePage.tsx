import { FileText } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import ExperienceTable from "@/components/workspace/ExperienceTable";
import { projects } from "@/data/portfolio";
import { projectPage } from "@/lib/workspace";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const hackathons = [...projects].reverse().filter((p) => /hack/i.test(p.context));

export default function ExperiencePage() {
  const { hash } = useLocation();
  return (
    <>
      <ExperienceTable key={hash} standalone />
      <section aria-labelledby="xp-hack">
        <h2 id="xp-hack" className="ink-label">
          Hackathons
        </h2>
        <div className="ink-accordion-list">
          {hackathons.map((p) => (
            <details className="ink-accordion" key={p.title}>
              <summary>
                <span className="hack-name">
                  <FileText size={16} />
                  {p.title}
                </span>
                {p.award && (
                  <span className="chip" data-tag="School">
                    {p.award}
                  </span>
                )}
                <span className="ink-accordion-meta">
                  {p.context} · {p.dates}
                </span>
              </summary>
              <div className="ink-accordion-body">
                <p>{p.summary}</p>
                <div className="ink-item-links">
                  <Link to={projectPage(p).path}>Open project</Link>
                  {p.caseStudy && <Link to={p.caseStudy}>Case study</Link>}
                  {p.live && (
                    <a href={p.live} {...ext}>
                      Live project ↗
                    </a>
                  )}
                  {p.github && (
                    <a href={p.github} {...ext}>
                      Source ↗
                    </a>
                  )}
                </div>
              </div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
