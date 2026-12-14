import { Link, useParams } from "react-router-dom";
import { log } from "@/data/log";

export default function LogPage() {
  const { slug } = useParams();
  const entries = slug ? log.filter((entry) => entry.slug === slug) : log;
  return (
    <section className="ink-prose">
      <h2 className="ink-label ink-label--first">{slug ? <Link to="/log">Build log</Link> : "Build log"}</h2>
      {!entries.length && (
        <p>
          Entry unavailable. <Link to="/log">Browse all entries</Link>
        </p>
      )}
      {entries.map((entry) => (
        <article className="journal-entry" key={entry.slug}>
          <div className="detail-meta">
            {entry.date} · {entry.project}
          </div>
          <h3>{slug ? entry.title : <Link to={`/log/${entry.slug}`}>{entry.title}</Link>}</h3>
          <p>{entry.body}</p>
          <p className="ink-item-links">
            {entry.url.startsWith("/") ? (
              <Link to={entry.url}>{entry.link}</Link>
            ) : (
              <a href={entry.url} target="_blank" rel="noopener noreferrer">
                {entry.link} ↗
              </a>
            )}
          </p>
        </article>
      ))}
      {slug && entries.length > 0 && (
        <Link className="ink-link-action" to="/log">
          ← all entries
        </Link>
      )}
    </section>
  );
}
