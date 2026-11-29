import { education, experience, leadership, projects } from "@/data/portfolio";
import { Link } from "react-router-dom";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const hackathons = [...projects].reverse().filter((p) => /hack/i.test(p.context));

export default function ExperiencePage() {
  return (
    <div className="ink-prose">
      <section aria-labelledby="xp-work">
        <h2 id="xp-work" className="ink-label ink-label--first">
          Experience
        </h2>
        {experience.map((job) => (
          <div key={`${job.org}-${job.dates}`} className="ink-exp">
            {job.logo && (
              <img
                className={job.logoBleed ? "ink-exp-logo ink-exp-logo--bleed" : "ink-exp-logo"}
                src={job.logo}
                alt=""
                width={28}
                height={28}
                aria-hidden="true"
              />
            )}
            <div className="ink-exp-body">
              <div className="ink-exp-head">
                {job.url ? (
                  <a href={job.url} {...ext} className="ink-exp-org">
                    {job.org}
                  </a>
                ) : (
                  <span className="ink-exp-org">{job.org}</span>
                )}
                <span className="ink-exp-when">{job.dates}</span>
              </div>
              <div className="ink-exp-role">
                {job.role}
                {job.employmentType && <> &middot; {job.employmentType}</>}
                {job.location && <> &middot; {job.location}</>}
              </div>
              {job.points.length > 0 && (
                <ul className="ink-exp-points">
                  {job.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="xp-lead">
        <h2 id="xp-lead" className="ink-label">
          Leadership
        </h2>
        {leadership.map((item) => (
          <div key={`${item.org}-${item.dates}`} className="ink-exp">
            {item.logo && (
              <img
                className="ink-exp-logo"
                src={item.logo}
                alt=""
                width={28}
                height={28}
                aria-hidden="true"
              />
            )}
            <div className="ink-exp-body">
              <div className="ink-exp-head">
                {item.url ? (
                  <a href={item.url} {...ext} className="ink-exp-org">
                    {item.org}
                  </a>
                ) : (
                  <span className="ink-exp-org">{item.org}</span>
                )}
                <span className="ink-exp-when">{item.dates}</span>
              </div>
              <div className="ink-exp-role">
                {item.role}
                {item.location && <> &middot; {item.location}</>}
              </div>
              {item.points.length > 0 && (
                <ul className="ink-exp-points">
                  {item.points.map((pt) => (
                    <li key={pt}>{pt}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}
      </section>

      <section aria-labelledby="xp-edu">
        <h2 id="xp-edu" className="ink-label">
          Education
        </h2>
        {education.map((ed) => (
          <div key={ed.school} className="ink-exp">
            {ed.logo && (
              <img
                className="ink-exp-logo"
                src={ed.logo}
                alt=""
                width={28}
                height={28}
                aria-hidden="true"
              />
            )}
            <div className="ink-exp-body">
              <div className="ink-exp-head">
                {ed.url ? (
                  <a href={ed.url} {...ext} className="ink-exp-org">
                    {ed.school}
                  </a>
                ) : (
                  <span className="ink-exp-org">{ed.school}</span>
                )}
                {ed.note && <span className="ink-exp-when">{ed.note}</span>}
              </div>
              <div className="ink-exp-role">
                {ed.program}
                {ed.location ? ` · ${ed.location}` : ""}
              </div>
            </div>
          </div>
        ))}
      </section>

      {hackathons.length > 0 && (
        <section aria-labelledby="xp-hack">
          <h2 id="xp-hack" className="ink-label">
            Hackathons
          </h2>
          {hackathons.map((p) => (
            <article key={p.title} className="ink-item">
              <div className="ink-item-head">
                <h3>
                  {p.title}
                  {p.award && <span className="ink-item-badge">&middot; {p.award}</span>}
                </h3>
                <span className="ink-item-meta">
                  {p.context} &middot; {p.dates}
                </span>
              </div>
              <p className="ink-item-desc">{p.summary}</p>
              <p className="ink-item-links">
                {p.caseStudy && (
                  <Link to={p.caseStudy} className="ink-link-action">
                    case study
                  </Link>
                )}
                {p.live && (
                  <a href={p.live} {...ext} className="ink-link-action">
                    live
                  </a>
                )}
                {p.github && (
                  <a href={p.github} {...ext} className="ink-link-action">
                    source
                  </a>
                )}
              </p>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
