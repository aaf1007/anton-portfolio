import type { IncomingMessage, ServerResponse } from "node:http";

const user = "aaf1007";
async function github(url: string) {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(6500),
    headers: { "User-Agent": "anton-portfolio" },
  });
  if (!response.ok) throw new Error("GitHub unavailable");
  return response;
}

// Associate the public profile's cells with their accessible contribution counts.
export function parseCalendar(html: string) {
  const counts = new Map<string, number>();
  for (const [, id, label] of html.matchAll(
    /<tool-tip[^>]*for="(contribution-day-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on/gi,
  )) {
    counts.set(id, Number(label.replaceAll(",", "")) || 0);
  }
  const days = [];
  for (const [, date, id, level] of html.matchAll(
    /data-date="([\d-]+)"[^>]+id="([^"]+)"[^>]+data-level="([0-4])"/g,
  )) {
    const count = counts.get(id);
    if (count !== undefined) days.push({ date, count, level: Number(level) });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

async function recent() {
  const response = await github(
    `https://api.github.com/search/commits?q=author:${user}+merge:false&sort=author-date&order=desc&per_page=5`,
  );
  const { items } = (await response.json()) as {
    items: {
      repository: { full_name: string };
      commit: { message: string; author: { date: string } };
      html_url: string;
    }[];
  };
  return items.map((item) => ({
    repo: item.repository.full_name,
    title: item.commit.message.split("\n")[0].slice(0, 140),
    date: item.commit.author.date,
    url: item.html_url,
  }));
}

async function activity() {
  const [days, commits] = await Promise.all([
    github(`https://github.com/users/${user}/contributions`)
      .then((r) => r.text())
      .then(parseCalendar)
      .catch(() => []),
    recent().catch(() => []),
  ]);
  return { days, commits };
}

let cached: { until: number; result: ReturnType<typeof activity> } | undefined;
export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== "GET") {
    res.writeHead(405).end();
    return;
  }
  if (!cached || cached.until < Date.now()) cached = { until: Date.now() + 900000, result: activity() };
  const data = await cached.result;
  const available = data.days.length || data.commits.length;
  if (!available) cached = undefined;
  res.writeHead(available ? 200 : 503, {
    "Content-Type": "application/json",
    "Cache-Control": available
      ? "public, max-age=300, s-maxage=900, stale-while-revalidate=86400"
      : "no-store",
  });
  res.end(JSON.stringify(data));
}
