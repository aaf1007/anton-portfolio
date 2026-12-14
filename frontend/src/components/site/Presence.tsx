import { useEffect, useState } from "react";

const key = "anton-presence";
const expiry = 75_000;
let session: string | undefined;

function visitor() {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    if (value?.until > Date.now()) session = value.id;
    else session = crypto.randomUUID();
    localStorage.setItem(key, JSON.stringify({ id: session, until: Date.now() + expiry }));
  } catch {
    session ??= crypto.randomUUID();
  }
  return session;
}

export default function Presence() {
  const [count, setCount] = useState<number>();
  useEffect(() => {
    let current = true;
    async function update() {
      if (document.hidden) return;
      try {
        const r = await fetch("/api/community", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "visit", id: visitor() }),
          signal: AbortSignal.timeout(8000),
        });
        const data = await r.json();
        if (current) setCount(r.ok && Number.isInteger(data.count) ? data.count : undefined);
      } catch {
        if (current) setCount(undefined);
      }
    }
    void update();
    const timer = window.setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    return () => {
      current = false;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return count ? (
    <span className="presence" title="Browsers active in the last 75 seconds, including yours">
      {count} here now
    </span>
  ) : null;
}
