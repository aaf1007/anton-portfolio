import { useEffect, useRef, useState } from "react";

const COUNTER = "https://abacus.jasoncameron.dev";
const KEY = "antonflorendo.portfolio/highfive";
const STORAGE_KEY = "anton-highfived";
const CACHE_KEY = "anton-highfive-count";
const TIMEOUT_MS = 5000;

function readStore(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStore(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode */
  }
}

async function fetchCount(path: "get" | "hit"): Promise<number> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${COUNTER}/${path}/${KEY}`, {
      signal: controller.signal,
      cache: "no-store",
    });
    if (!res.ok) throw new Error(String(res.status));
    const data = (await res.json()) as { value?: unknown };
    if (typeof data.value !== "number") throw new Error("bad payload");
    writeStore(CACHE_KEY, String(data.value));
    return data.value;
  } finally {
    window.clearTimeout(timer);
  }
}

/** A tiny burst of warm monochrome ink particles originating from the button. */
function burstParticles(el: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = el.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:100;";
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.scale(dpr, dpr);
  document.body.appendChild(canvas);

  const isLight = document.documentElement.dataset.theme === "light";
  const colors = isLight ? ["#16171a", "#787878"] : ["#ededed", "#a3a3a3"];
  const ox = rect.left + 20;
  const oy = rect.top + rect.height / 2;

  const particles = Array.from({ length: 16 }, () => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.3;
    const speed = 2.6 + Math.random() * 3.4;
    return {
      x: ox,
      y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 2.5 + Math.random() * 2.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
    };
  });

  const start = performance.now();
  const duration = 700;

  const tick = (now: number) => {
    const t = (now - start) / duration;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (t >= 1) {
      canvas.remove();
      return;
    }
    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.14;
      p.rot += p.vr;
      p.life = 1 - t;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
      ctx.restore();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export default function HighFive() {
  const cachedRaw = readStore(CACHE_KEY);
  const cachedNum = cachedRaw !== null ? Number(cachedRaw) : NaN;
  const [count, setCount] = useState<number | null>(Number.isFinite(cachedNum) ? cachedNum : null);
  const [mine, setMine] = useState<boolean>(() => readStore(STORAGE_KEY) === "1");
  const [slapped, setSlapped] = useState(false);
  const [offline, setOffline] = useState(false);
  const inFlight = useRef(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    fetchCount("get")
      .then((value) => {
        if (!active || inFlight.current) return;
        setCount(value);
      })
      .catch(() => {
        if (active) setOffline(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleClick = () => {
    setSlapped(false);
    requestAnimationFrame(() => setSlapped(true));

    if (mine || inFlight.current) return;
    inFlight.current = true;
    setMine(true);
    writeStore(STORAGE_KEY, "1");
    if (rootRef.current) burstParticles(rootRef.current);

    setCount((prev) => (prev !== null ? prev + 1 : 1));

    fetchCount("hit")
      .then((value) => {
        setCount(value);
        setOffline(false);
      })
      .catch(() => {
        setOffline(true);
      })
      .finally(() => {
        inFlight.current = false;
      });
  };

  return (
    <div
      ref={rootRef}
      className={`ink-hf${mine ? " is-mine" : ""}${slapped ? " is-slapped" : ""}`}
    >
      <button
        type="button"
        className="ink-hf-tap"
        aria-pressed={mine}
        onClick={handleClick}
      >
        <svg
          className="ink-hf-icon"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2" />
          <path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2" />
          <path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8" />
          <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
        </svg>
        <span>high five</span>
        {count !== null && (
          <>
            <span className="ink-hf-count">{count.toLocaleString()}</span>
            <span className="ink-sr"> high fives</span>
          </>
        )}
        {count === null && !offline && <span className="ink-hf-count">&hellip;</span>}
      </button>
      <span className="ink-hf-sub" aria-live="polite">
        {mine ? "you're in the count" : ""}
      </span>
    </div>
  );
}
