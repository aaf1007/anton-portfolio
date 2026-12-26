import { Fragment } from "react";
import { technologies, techPath } from "@/data/stack";
import { experience, leadership, links, recruiterFaq, skillGroups } from "@/data/portfolio";
import { Link } from "react-router-dom";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function RecruitersPage() {
  return (
    <div className="ink-prose">
      <section aria-labelledby="rec-hi">
        <h2 id="rec-hi" className="ink-label ink-label--first">
          Hey, thanks for stopping by
        </h2>
        <p className="ink-recruiter-sub">
          A quick overview of who I am and what I&rsquo;ve shipped. Wherever I could, I linked the live app, case study,
          or source behind each project so you don&rsquo;t have to take my word for it.
        </p>
        <p className="ink-status">
          <span className="ink-status-dot" aria-hidden="true" />
          <span>
            Currently interning as a Software Engineer at <strong>SAP</strong> in Vancouver. Studying Data Science at <strong>SFU</strong>, graduating <strong>May 2028</strong>.
          </span>
        </p>
      </section>

      <section aria-labelledby="rec-looking">
        <h2 id="rec-looking" className="ink-label">
          What I&rsquo;m looking for
        </h2>
        <p className="ink-recruiter-sub">Four areas I&rsquo;d love to contribute to, each backed by shipped work:</p>
        <div className="ink-target-list">
          <p>
            <strong>Software Engineering Intern / Co-op roles</strong>: shipped 40 features and fixes in 2 months at{" "}
            <strong>SAP</strong> to launch an AI documentation workspace serving 20,000 API requests on day one, backed
            by comprehensive unit and regression test coverage.
          </p>
          <p>
            <strong>AI-native developer tooling</strong>: building{" "}
            <a href={links.loopy} {...ext}>
              Loopy
            </a>{" "}
            (graph-based workflow engine for coding agents in isolated Git worktrees),{" "}
            <a href={links.splice} {...ext}>
              Splice
            </a>{" "}
            (MCP server sharing versioned project context across ChatGPT, Claude, Codex and Claude Code), and
            maintaining{" "}
            <a href={links.antSkills} {...ext}>
              ant-skills
            </a>
            , an open-source collection of agent skills for code review, PR automation, and guided walkthroughs.
          </p>
          <p>
            <strong>Full-stack &amp; backend engineering</strong>: pure event-reducer architecture and Spring Boot
            microservices at <strong>SAP</strong>, plus a Dockerized Spring Boot + PostgreSQL solar sizing tool acquired
            and deployed by <strong>Xantrex Technology Inc.</strong> after a 4-month development cycle.
          </p>
          <p>
            <strong>Applied AI &amp; ML products</strong>:{" "}
            <a href="https://syllabyss.tech" {...ext}>
              Syllabyss
            </a>{" "}
            (two-pass Gemini citation pipeline confirming 98% of evidence + TimescaleDB hypertables),{" "}
            <Link to="/projects/verifai">VerifAI</Link> (Groq + Gemini Search Grounding Chrome extension),{" "}
            <Link to="/projects/bscode">BSCode</Link> (SillyHacks 2026 winner), and{" "}
            <Link to="/projects/careerconnect">SFU CareerConnect</Link>.
          </p>
        </div>
      </section>

      <section aria-labelledby="rec-exp">
        <h2 id="rec-exp" className="ink-label">
          Experience
        </h2>
        <div className="ink-accordion-list">
          {experience.map((job) => (
            <details key={`${job.org}-${job.dates}`} className="ink-accordion" open={job.current}>
              <summary>
                <span className="ink-accordion-left">
                  <span className="ink-accordion-title">{job.org}</span>
                  <span className="ink-accordion-meta">
                    {job.role}
                    {job.employmentType && <> &middot; {job.employmentType}</>}
                    {job.dates && <> &middot; {job.dates}</>}
                  </span>
                </span>
              </summary>
              <div className="ink-accordion-body">
                {job.points.length > 0 && (
                  <ul>
                    {job.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}
              </div>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="rec-lead">
        <h2 id="rec-lead" className="ink-label">
          Leadership
        </h2>
        <div className="ink-accordion-list">
          {leadership.map((item) => (
            <details key={`${item.org}-${item.dates}`} className="ink-accordion" open>
              <summary>
                <span className="ink-accordion-left">
                  <span className="ink-accordion-title">{item.org}</span>
                  <span className="ink-accordion-meta">
                    {item.role} &middot; {item.dates}
                  </span>
                </span>
              </summary>
              <div className="ink-accordion-body">
                {item.points.length > 0 && (
                  <ul>
                    {item.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                )}
              </div>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="rec-skills">
        <h2 id="rec-skills" className="ink-label">
          Skills
        </h2>
        <div className="ink-skills-table">
          {skillGroups.map((group) => (
            <div key={group.label} className="ink-skills-row">
              <span className="ink-skills-cat">{group.label}</span>
              <span className="ink-skills-vals">{group.items.map((item, index) => (
                <Fragment key={item}>
                  {index > 0 && " · "}
                  {technologies.some(tag => tag.name === item) ? <Link to={techPath(item)}>{item}</Link> : item}
                </Fragment>
              ))}</span>
            </div>
          ))}
        </div>
        <p className="ink-edu-note">
          B.S. Data Science, Simon Fraser University (Expected May 2028) &middot; Previously Computer Science, Douglas
          College. Coursework: Data Structures &amp; Algorithms, Software Engineering, Database Systems, Data Science,
          Server-Side Development, Artificial Intelligence, Probability &amp; Statistics, R for Data Science.
        </p>
      </section>

      <section aria-labelledby="rec-contact">
        <h2 id="rec-contact" className="ink-label">
          Contact
        </h2>
        <div className="ink-contact-links">
          <a href={links.github} {...ext}>
            GitHub
          </a>
          <a href={links.linkedin} {...ext}>
            LinkedIn
          </a>
          <a href={links.antSkills} {...ext}>
            ant-skills
          </a>
          <a href={`mailto:${links.email}`}>Email</a>
          <Link to={links.resume}>Resume page</Link>
          <a href={links.resumePdf} {...ext}>
            resume (PDF)
          </a>
        </div>
      </section>

      <section aria-labelledby="rec-faq">
        <h2 id="rec-faq" className="ink-label">
          FAQ
        </h2>
        <div className="ink-accordion-list">
          {recruiterFaq.map((item) => (
            <details key={item.q} className="ink-accordion">
              <summary>{item.q}</summary>
              <div className="ink-accordion-body">
                <p>{item.a}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
