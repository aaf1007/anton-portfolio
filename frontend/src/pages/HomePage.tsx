import Activity from "@/components/site/Activity";
import Stack from "@/components/site/Stack";
import HighFive from "@/components/site/HighFive";
import Projects from "@/components/workspace/Projects";
import ExperienceTable from "@/components/workspace/ExperienceTable";
import { ArrowUpRight, FileText, Mail, MessageCircle } from "lucide-react";
import { agentSkills, caseStudyEntries, introBio, links, news, openSource, profile } from "@/data/portfolio";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";

const newsPreviewCount = 4;
const skillsPreviewCount = 4;

export default function HomePage() {
  const { hash } = useLocation();
  const [newsExpanded, setNewsExpanded] = useState(false);
  const [skillsExpanded, setSkillsExpanded] = useState(false);

  return (
    <>
      <section aria-labelledby="sec-about">
        <h2 id="sec-about" className="ink-label ink-label--first">
          About me
        </h2>
        <p className="ink-intro">{introBio}</p>
        <p className="ink-status">
          <span className="ink-status-dot" aria-hidden />
          {profile.status}
        </p>
      </section>
      <ExperienceTable key={hash} />
      <div className="home-blocks">
        <section className="home-links">
          <h2>links</h2>
          <Link to="/resume">
            <FileText />
            résumé
          </Link>
          <a href={links.github} target="_blank" rel="noreferrer">
            <ArrowUpRight />
            github
          </a>
          <a href={links.linkedin} target="_blank" rel="noreferrer">
            <ArrowUpRight />
            linkedin
          </a>
          <a href={"mailto:" + links.email}>
            <Mail />
            email
          </a>
          <Link to="/guestbook">
            <MessageCircle />
            guestbook
          </Link>
          <HighFive />
        </section>
        <section aria-labelledby="sec-projects">
          <h2 id="sec-projects">projects</h2>
          <Projects compact />
        </section>
      </div>
      <div className="home-layout">
        <div className="home-main">
          <section aria-labelledby="sec-stack">
            <h2 id="sec-stack" className="ink-label">
              Tech stack
            </h2>
            <Stack />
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
                <h3>ant-skills</h3>
                <span className="ink-item-meta">{agentSkills.length} agent skills</span>
              </div>
              <p className="ink-item-desc">
                I built this open-source collection to share how I write, review, and learn from code. The
                skills work with Claude Code, Codex, Cursor, and other agents that support the same format.
              </p>
              <dl className="agent-skills" id="skills-list">
                {(skillsExpanded ? agentSkills : agentSkills.slice(0, skillsPreviewCount)).map(
                  ({ name, description }) => (
                    <div key={name}>
                      <dt>
                        <a
                          href={`${links.antSkills}/tree/main/skills/${name}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {name}
                        </a>
                      </dt>
                      <dd>{description}</dd>
                    </div>
                  ),
                )}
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
                <a href={links.antSkills} target="_blank" rel="noopener noreferrer" className="ink-link-action">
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
              <li key={`${item.date}-${i}`} className={item.featured ? "ink-news-featured" : undefined}>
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
    </>
  );
}
