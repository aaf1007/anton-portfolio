import Activity from "@/components/site/Activity";
import Presence from "@/components/site/Presence";
import Stack from "@/components/site/Stack";
import { BookOpen } from "lucide-react";
import DemoModal from "@/components/site/DemoModal";
import HighFive from "@/components/site/HighFive";
import ProjectItem from "@/components/site/ProjectItem";
import {
  agentSkills,
  caseStudyEntries,
  education,
  experience,
  introBio,
  leadership,
  links,
  news,
  openSource,
  profile,
  projects,
  type Experience,
  type Project,
} from "@/data/portfolio";
import { useState } from "react";
import { Link } from "react-router-dom";

const newsPreviewCount = 4;
const skillsPreviewCount = 4;
const featuredProjects = [...projects].reverse().filter((p) => p.featured);

function ExperienceEntry({ job }: { job: Experience }) {
  return (
    <div className="ink-exp">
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
            <a
              href={job.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ink-exp-org"
            >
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
            {job.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [newsExpanded, setNewsExpanded] = useState(false);
  const [skillsExpanded, setSkillsExpanded] = useState(false);
  const [demoProject, setDemoProject] = useState<Project | null>(null);

  return (
    <>
      <div className="home-layout">
        <div className="home-main">
          <div className="ink-prose">
            <p className="ink-intro">{introBio}</p>
            <p className="ink-status">
              <span className="ink-status-dot" aria-hidden="true" />
              <span>{profile.status}</span>
            </p>
            <div className="home-actions">
              <HighFive />
              <Link to="/guestbook" className="guest-link"><BookOpen size={15} aria-hidden />guestbook</Link>
              <Presence />
            </div>
          </div>

          <section aria-labelledby="sec-experience">
            <h2 id="sec-experience" className="ink-label">
              Experience
            </h2>
            {experience.map((job) => (
              <ExperienceEntry key={`${job.org}-${job.dates}`} job={job} />
            ))}
          </section>

          <section aria-labelledby="sec-leadership">
            <h2 id="sec-leadership" className="ink-label">
              Leadership
            </h2>
            {leadership.map((item) => (
              <ExperienceEntry key={`${item.org}-${item.dates}`} job={item} />
            ))}
          </section>

          <section aria-labelledby="sec-education">
            <h2 id="sec-education" className="ink-label">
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
                      <a
                        href={ed.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ink-exp-org"
                      >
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

          <section aria-labelledby="sec-stack">
            <h2 id="sec-stack" className="ink-label">Tech stack</h2>
            <Stack />
          </section>

          <section aria-labelledby="sec-projects">
            <div className="ink-label-row">
              <h2 id="sec-projects" className="ink-label">
                Projects
              </h2>
              <Link to="/projects" className="ink-label-more">
                all {projects.length} projects &rarr;
              </Link>
            </div>
            {featuredProjects.map((project) => (
              <ProjectItem
                key={project.title}
                project={project}
                onOpenDemo={setDemoProject}
              />
            ))}
          </section>

          <section aria-labelledby="sec-open-source">
            <h2 id="sec-open-source" className="ink-label">
              Open Source
            </h2>
            {openSource.map((item) => (
              <article key={item.pr} className="ink-item">
                <div className="ink-item-head">
                  <h3>
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.project}
                    </a>
                  </h3>
                  <span className="ink-item-meta">{item.date}</span>
                </div>
                <p className="ink-item-desc">{item.description}</p>
                <p className="ink-item-links">
                  <a href={item.pr} target="_blank" rel="noopener noreferrer" className="ink-link-action">
                    Merged PR #{item.pr.split("/").pop()}
                  </a>
                </p>
              </article>
            ))}
          </section>

          <section aria-labelledby="sec-ai-workflow">
            <h2 id="sec-ai-workflow" className="ink-label">
              AI Workflow
            </h2>
            <article className="ink-item">
              <div className="ink-item-head">
                <h3>
                  <a href={links.loopy} target="_blank" rel="noopener noreferrer">
                    Loopy
                  </a>
                </h3>
              </div>
              <p className="ink-item-desc">This is what I’m currently using to do all my development in.</p>
            </article>
            <article className="ink-item">
              <div className="ink-item-head">
                <h3>ant-skills</h3>
                <span className="ink-item-meta">{agentSkills.length} agent skills</span>
              </div>
              <p className="ink-item-desc">
                I built this open-source collection to share how I write, review, and learn from code.
                The skills work with Claude Code, Codex, Cursor, and other agents that support the same format.
              </p>
              <dl className="agent-skills" id="skills-list">
                {(skillsExpanded ? agentSkills : agentSkills.slice(0, skillsPreviewCount)).map(({ name, description }) => (
                  <div key={name}>
                    <dt>
                      <a href={`${links.antSkills}/tree/main/skills/${name}`} target="_blank" rel="noopener noreferrer">
                        {name}
                      </a>
                    </dt>
                    <dd>{description}</dd>
                  </div>
                ))}
              </dl>
              {agentSkills.length > skillsPreviewCount && (
                <button
                  type="button"
                  className="ink-link-action"
                  aria-expanded={skillsExpanded}
                  aria-controls="skills-list"
                  onClick={() => setSkillsExpanded((expanded) => !expanded)}
                >
                  {skillsExpanded ? "Show fewer skills" : `Show all ${agentSkills.length} skills`}
                </button>
              )}
              <p className="ink-item-links">
                <a
                  href={links.antSkills}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ink-link-action"
                >
                  github.com/aaf1007/ant-skills
                </a>
              </p>
            </article>
          </section>

          <section aria-labelledby="sec-case-studies">
            <h2 id="sec-case-studies" className="ink-label">
              Case Studies
            </h2>
            <ul className="ink-posts">
              {caseStudyEntries.map((entry) => (
                <li key={entry.to}>
                  <span className="ink-post-date">{entry.date}</span>
                  <Link to={entry.to}>{entry.title}</Link>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="home-news" aria-labelledby="sec-news">
          <h2 id="sec-news" className="ink-label ink-label--first">
            Latest News
          </h2>
          <ul className="ink-news" id="news-list">
            {(newsExpanded ? news : news.slice(0, newsPreviewCount)).map((item, i) => (
              <li
                key={`${item.date}-${i}`}
                className={item.featured ? "ink-news-featured" : undefined}
              >
                <span className="ink-news-date">{item.date}</span>
                <span className="ink-news-body">{item.body}</span>
              </li>
            ))}
          </ul>
          {news.length > newsPreviewCount && (
            <button
              type="button"
              className="ink-link-action news-toggle"
              aria-expanded={newsExpanded}
              aria-controls="news-list"
              onClick={() => setNewsExpanded((expanded) => !expanded)}
            >
              {newsExpanded ? "View less" : "View more"}
            </button>
          )}
          <Activity compact />
        </aside>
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
