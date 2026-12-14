import { useEffect, useRef, useState } from "react";
import { GitCommitHorizontal } from "lucide-react";
import { links } from "@/data/portfolio";

type Day = { date: string; level: number; count: number };
type ActivityData = { days: Day[]; commits: { date: string; repo: string; url: string; title: string }[] };
const dateLabel = new Intl.DateTimeFormat("en-CA", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});
const describe = (day: Day) =>
  `${day.count} contribution${day.count === 1 ? "" : "s"} on ${dateLabel.format(new Date(day.date))}`;

const monthLabel = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });

function Calendar({ days, compact }: { days: Day[]; compact: boolean }) {
  const [selected, setSelected] = useState<number>();
  const weekday = new Date(days.at(-1)!.date).getUTCDay();
  const visible = compact ? days.slice(-(19 * 7 + weekday + 1)) : days;
  const total = visible.reduce((n, day) => day.count + n, 0);
  const offset = new Date(visible[0].date).getUTCDay();
  const weeks = Math.ceil((visible.length + offset) / 7);
  const columns = { gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` };
  const current = selected ?? visible.length - 1;

  // Include a partial first month when at least three columns are available.
  const months = visible.flatMap(({ date }, index) => {
    if (index === 0 && compact && new Date(date).getUTCDate() <= 14) {
      return [{ week: 0, label: monthLabel.format(new Date(date)) }];
    }
    if (!date.endsWith("-01")) return [];
    const week = Math.floor((index + offset) / 7);
    if (week > weeks - (compact ? 2 : 3) || (compact && index > 0 && week < 2)) return [];
    return [{ week, label: monthLabel.format(new Date(date)) }];
  });

  function move(event: React.KeyboardEvent) {
    const next: Record<string, number> = {
      ArrowLeft: current - 7,
      ArrowRight: current + 7,
      ArrowUp: current - 1,
      ArrowDown: current + 1,
      Home: 0,
      End: visible.length - 1,
    };
    if (event.key === "Escape") {
      setSelected(undefined);
    } else if (Object.hasOwn(next, event.key)) {
      event.preventDefault();
      setSelected(Math.max(0, Math.min(next[event.key], visible.length - 1)));
    }
  }

  return (
    <div className={compact ? "contributions" : "contributions contributions-year"}>
      <div className="activity-months" style={columns} aria-hidden="true">
        {months.map(({ week, label }) => (
          <span key={week} style={{ gridColumn: week + 1 }}>
            {label}
          </span>
        ))}
      </div>
      <div
        className="activity-grid"
        style={columns}
        tabIndex={0}
        role="slider"
        aria-label="Explore daily GitHub contributions"
        aria-valuemin={0}
        aria-valuemax={visible.length - 1}
        aria-valuenow={current}
        aria-valuetext={describe(visible[current])}
        onKeyDown={move}
        onFocus={(e) => {
          if (e.currentTarget.matches(":focus-visible")) setSelected(current);
        }}
        onBlur={() => setSelected(undefined)}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setSelected(undefined);
        }}
      >
        {visible.map((day, index) => (
          <span
            key={day.date}
            style={index === 0 ? { gridRowStart: offset + 1 } : undefined}
            data-level={day.level}
            data-active={selected === index || undefined}
            onPointerEnter={() => setSelected(index)}
            onPointerDown={() => setSelected(index)}
          />
        ))}
      </div>
      <div className="activity-caption">
        {selected === undefined ? (
          <span>
            <strong>{total.toLocaleString()}</strong> contributions in {visible.length} days
          </span>
        ) : (
          <span>{describe(visible[selected])}</span>
        )}
        <span className="activity-scale" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((level) => (
            <i key={level} data-level={level} />
          ))}
        </span>
      </div>
    </div>
  );
}

export default function Activity({ compact = false }: { compact?: boolean }) {
  const section = useRef<HTMLElement>(null);
  const [wide, setWide] = useState(false);
  useEffect(() => {
    if (!compact) return;
    const observer = new ResizeObserver(([entry]) => setWide(entry.contentRect.width >= 480));
    observer.observe(section.current!);
    return () => observer.disconnect();
  }, [compact]);

  const [data, setData] = useState<ActivityData | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/github", { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setData({ days: [], commits: [] });
      });
    return () => controller.abort();
  }, []);
  return (
    <section ref={section} className="github-activity" id="activity" aria-label="GitHub activity">
      <div className="ink-label-row">
        <h2 className="ink-label">GitHub activity</h2>
        <a className="ink-label-more" href={links.github} target="_blank" rel="noopener noreferrer">
          @aaf1007 ↗
        </a>
      </div>
      {!data ? (
        <p className="detail-meta">Loading activity…</p>
      ) : (
        <>
          {data.days.length > 0 && (
            <Calendar key={String(wide)} days={data.days} compact={compact && !wide} />
          )}
          {!data.days.length && !data.commits.length && (
            <p className="detail-meta">
              Activity unavailable. <a href={links.github}>View on GitHub</a>
            </p>
          )}
          <ul className="commit-list">
            {data.commits.slice(0, compact ? 3 : 5).map((commit) => (
              <li key={commit.url}>
                <GitCommitHorizontal size={16} aria-hidden />
                <a href={commit.url} target="_blank" rel="noopener noreferrer">
                  <span>
                    {commit.repo.split("/").at(-1)} · {dateLabel.format(new Date(commit.date.slice(0, 10)))}
                  </span>
                  {commit.title}
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
