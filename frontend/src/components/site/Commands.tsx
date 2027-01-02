import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, X } from "lucide-react";
import { links, projects } from "@/data/portfolio";
import { technologies, techPath } from "@/data/stack";
import { casePages, projectPage } from "@/lib/workspace";
import { flipTheme } from "@/lib/theme";

const pages = [
  ["Home", "/"],
  ["About me", "/#sec-about"],
  ["Experience", "/experience"],
  ["Projects", "/projects"],
  ["Latest news", "/#sec-news"],
  ["Guestbook", "/guestbook"],
  ["Life", "/life"],
  ["For recruiters", "/recruiters"],
  ["Resume", "/resume"],
  ["GitHub activity", "/#activity"],
  ["Education", "/#sec-education"],
  ["Leadership", "/#sec-leadership"],
  ["Tech stack", "/#sec-stack"],
  ["AI workflow", "/#sec-ai-workflow"],
  ["Open source", "/#sec-open-source"],
  ["Case studies", "/#sec-case-studies"],
];

type Command = { label: string; group: string; to?: string; action?: "copy" | "theme"; keywords?: string };
const commands: Command[] = [
  ...pages.slice(0, 5).map(([label, to]) => ({ label, to, group: "Page" })),
  { label: "Copy email", action: "copy", group: "Action" },
  { label: "Switch theme", action: "theme", group: "Action", keywords: "dark light" },
  { label: "Open resume PDF", to: links.resumePdf, group: "Action" },
  ...pages.slice(5).map(([label, to]) => ({ label, to, group: "Page" })),
  { label: "GitHub", to: links.github, group: "Profile" },
  { label: "LinkedIn", to: links.linkedin, group: "Profile" },
  ...casePages.map((page) => ({ label: page.title, group: "Case study", to: page.path })),
  ...[...projects].reverse().map((p) => ({
    label: p.title,
    group: "Project",
    to: projectPage(p).path,
    keywords: [...(p.aliases ?? []), ...p.stack].join(" "),
  })),
  ...technologies.map(({ name }) => ({ label: name, group: "Tech stack", to: techPath(name) })),
];

export default function Commands() {
  const navigate = useNavigate();
  const modal = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const [notice, setNotice] = useState("");
  const needle = query.trim().toLowerCase();
  const matches = commands.filter((c) => c.label.toLowerCase().includes(needle));
  const results = [
    ...matches,
    ...commands.filter(
      (c) => !matches.includes(c) && (c.group + " " + (c.keywords ?? "")).toLowerCase().includes(needle),
    ),
  ];

  function open() {
    setQuery("");
    setIndex(0);
    modal.current?.showModal();
    input.current?.focus();
    modal.current?.querySelector("[role=listbox]")?.scrollTo(0, 0);
  }

  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k" || event.repeat) return;
      if (
        !modal.current?.open &&
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.closest("input,textarea,select,[role=dialog],dialog"))
      )
        return;
      event.preventDefault();
      if (modal.current?.open) modal.current.close();
      else open();
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(timer);
  }, [notice]);

  async function choose(item: Command) {
    modal.current?.close();
    if (item.action === "theme") return flipTheme();
    if (item.action === "copy") {
      try {
        await navigator.clipboard.writeText(links.email);
        setNotice("Email copied");
      } catch {
        setNotice(links.email);
      }
    } else if (item.to) {
      if (item.to.startsWith("https:") || item.to === links.resumePdf)
        window.open(item.to, "_blank", "noopener,noreferrer");
      else navigate(item.to);
    }
  }

  return (
    <>
      <button
        className="command-trigger"
        onClick={open}
        aria-label="Search pages and commands"
        aria-haspopup="dialog"
      >
        <Search aria-hidden size={15} />
        <span>Search</span>
        <kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K"}</kbd>
      </button>
      <dialog
        className="command-dialog"
        ref={modal}
        aria-label="Search portfolio"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="command-input">
          <Search size={18} aria-hidden />
          <input
            ref={input}
            role="combobox"
            aria-controls="commands"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-activedescendant={results.length ? "cmd-" + index : undefined}
            aria-label="Search portfolio"
            autoComplete="off"
            placeholder="Search pages, projects, and actions…"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setIndex(0);
              document.getElementById("commands")?.scrollTo(0, 0);
            }}
            onKeyDown={(e) => {
              if (!results.length || e.nativeEvent.isComposing) return;
              if (e.key === "Enter") {
                e.preventDefault();
                void choose(results[index]);
              }
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const next = (index + (e.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
                setIndex(next);
                document.getElementById("cmd-" + next)?.scrollIntoView({ block: "nearest" });
              }
            }}
          />
          <button aria-label="Close search" onClick={() => modal.current?.close()}>
            <X size={18} />
          </button>
        </div>
        <div id="commands" role="listbox" aria-label="Results">
          {results.map((item, i) => (
            <button
              type="button"
              role="option"
              tabIndex={-1}
              id={"cmd-" + i}
              key={item.group + item.label}
              aria-selected={i === index}
              onMouseMove={() => setIndex(i)}
              onClick={() => void choose(item)}
            >
              {item.label}
              <span>{item.group}</span>
            </button>
          ))}
          {!results.length && <p>No matches. Try a project or technology.</p>}
        </div>
        <div className="command-hint">↑ ↓ navigate · ↵ select · esc close</div>
      </dialog>
      {notice && (
        <span role="status" className="copy-status">
          {notice}
        </span>
      )}
    </>
  );
}
