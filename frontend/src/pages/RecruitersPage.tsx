import { UserRound } from "lucide-react";
import { Fragment } from "react";
import { technologies, techPath } from "@/data/stack";
import { experience, leadership, links, recruiterFaq, skillGroups } from "@/data/portfolio";
import { Link } from "react-router-dom";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function RecruitersPage() {
  return (
    <div className="ink-prose">
      <div className="recruiter-callout" id="rec-hi">
        <UserRound aria-hidden size={20} />
        <div>
          <p>
            I’m Anton, a software engineering intern at <strong>SAP</strong> in Vancouver. I study Data Science
            at <strong>SFU</strong> and graduate in <strong>May 2028</strong>.
          </p>
          <div className="ink-item-links">
            <Link to="/resume">Résumé</Link>
            <Link to="/projects">Projects</Link>
            <a href={`mailto:${links.email}`}>Email me</a>
          </div>
        </div>
      </div>
      <section aria-labelledby="rec-looking">
        <h2 id="rec-looking" className="ink-label">
          What I&rsquo;m looking for
        </h2>
        <div className="ink-accordion-list">
          <details className="ink-accordion" open>
            <summary>Software engineering internships and co-ops</summary>
            <p className="ink-accordion-body">
              At SAP, I shipped 40 features and fixes in two months, with unit and regression tests. Our AI
              documentation workspace handled 20,000 API requests on launch day.
            </p>
          </details>
          <details className="ink-accordion">
            <summary>AI developer tools</summary>
            <p className="ink-accordion-body">
              I’m building{" "}
              <a href={links.splice} {...ext}>
                Splice
              </a>
              , an MCP server that shares versioned project context across ChatGPT, Claude, Codex and Claude
              Code. I also maintain{" "}
              <a href={links.antSkills} {...ext}>
                ant-skills
              </a>
              , an open-source collection of agent skills for code review, PR automation and guided
              walkthroughs.
            </p>
          </details>
          <details className="ink-accordion">
            <summary>Full-stack and backend engineering</summary>
            <p className="ink-accordion-body">
              At SAP, I work with event reducers and Spring Boot microservices. I also spent four months
              building a solar sizing tool with Docker, Spring Boot and PostgreSQL. Xantrex Technology Inc.
              acquired and deployed it.
            </p>
          </details>
          <details className="ink-accordion">
            <summary>Applied AI and machine learning</summary>
            <p className="ink-accordion-body">
              <a href="https://syllabyss.tech" {...ext}>
                Syllabyss
              </a>{" "}
              uses TimescaleDB hypertables and a two-pass Gemini pipeline that verified 98% of citation
              evidence. I’ve also worked on <Link to="/projects/verifai">VerifAI</Link>, a Chrome extension
              using Groq and Gemini Search Grounding, <Link to="/projects/bscode">BSCode</Link>, a SillyHacks
              2026 winner, and <Link to="/projects/careerconnect">SFU CareerConnect</Link>.
            </p>
          </details>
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
                <p>
                  {job.url ? (
                    <a href={job.url} {...ext}>
                      {job.org} ↗
                    </a>
                  ) : (
                    job.org
                  )}
                  {job.location && " · " + job.location}
                </p>
                {!!job.stack.length && <p>{job.stack.join(" · ")}</p>}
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
                <p>
                  {item.url ? (
                    <a href={item.url} {...ext}>
                      {item.org} ↗
                    </a>
                  ) : (
                    item.org
                  )}
                  {item.location && " · " + item.location}
                </p>
                {!!item.stack.length && <p>{item.stack.join(" · ")}</p>}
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
              <span className="ink-skills-vals">
                {group.items.map((item, index) => (
                  <Fragment key={item}>
                    {index > 0 && " · "}
                    {technologies.some((tag) => tag.name === item) ? (
                      <Link to={techPath(item)}>{item}</Link>
                    ) : (
                      item
                    )}
                  </Fragment>
                ))}
              </span>
            </div>
          ))}
        </div>
        <p className="ink-edu-note">
          B.S. Data Science, Simon Fraser University (Expected May 2028) &middot; Previously Computer Science,
          Douglas College. Coursework: Data Structures &amp; Algorithms, Software Engineering, Database Systems,
          Data Science, Server-Side Development, Artificial Intelligence, Probability &amp; Statistics, R for
          Data Science.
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
