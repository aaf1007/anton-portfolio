import { Link } from "react-router-dom";
import Activity from "@/components/site/Activity";
import { links } from "@/data/portfolio";

export default function NowPage() {
  return (
    <div className="ink-prose">
      <div className="ink-label-row now-heading">
        <h2 className="ink-label">Now</h2>
        <span className="detail-meta">Vancouver · December 2026</span>
      </div>
      <article className="journal-entry">
        <h3>Building Loopy</h3>
        <p>
          I do my development in <a href={links.loopy}>Loopy</a>. Each coding agent can work in its own Git
          worktree, so I can review one change while another is still running.
        </p>
      </article>
      <article className="journal-entry">
        <h3>Working at SAP and studying at SFU</h3>
        <p>
          I’m a software engineering intern on the SAP Help Portal team in Vancouver. I work on documentation
          tools and how the interface tracks an agent’s progress. I’m also working toward my data science
          degree at Simon Fraser University.
        </p>
      </article>
      <article className="journal-entry">
        <h3>What I’m curious about</h3>
        <p>
          When I switch coding agents halfway through a task, which one did I actually use the most? I’m
          exploring how to show that history in Loopy, including the times a provider runs a different model
          than the one I picked.
        </p>
      </article>
      <Link className="ink-link-action" to="/log">
        Read the build log →
      </Link>
      <Activity />
    </div>
  );
}
