import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronDown,
  House,
  Mail,
  MessageCircle,
  PanelLeft,
  Newspaper,
  PenLine,
  Trash2,
  BriefcaseBusiness,
  GraduationCap,
  UserRound,
} from "lucide-react";
import { links, profile, projects } from "@/data/portfolio";
import { casePages, directory, home, pages, projectPage, type Page } from "@/lib/workspace";
import ThemeToggle from "./ThemeToggle";
import { PageActions } from "../workspace/PageActions";
import { useWorkspace } from "../workspace/state";
import type { ReactNode } from "react";

const featured = [...projects]
  .reverse()
  .filter((project) => project.featured)
  .map(projectPage);
const profiles = [
  ["GitHub", links.github],
  ["LinkedIn", links.linkedin],
  ["ant-skills", links.antSkills],
  ["Résumé PDF", links.resumePdf],
  ["Email", "mailto:" + links.email],
];

function Group({ title, children, clear }: { title: string; children: ReactNode; clear?: () => void }) {
  return (
    <details open className="nav-group">
      <summary>
        {title}
        <ChevronDown size={12} />
      </summary>
      {children}
      {clear && (
        <button className="nav-row clear-history" onClick={clear}>
          <Trash2 />
          Clear recents
        </button>
      )}
    </details>
  );
}

export function PageIcon({ page }: { page: Page }) {
  if (page === home) return <img className="mini-icon" alt="" src={profile.avatar} />;
  return <page.icon aria-hidden />;
}

export default function Nav({
  current,
  collapse,
  children,
}: {
  current: Page;
  collapse: () => void;
  children?: ReactNode;
}) {
  const { favorites, recents, clearRecents } = useWorkspace();
  function row(page: Page) {
    return (
      <PageActions key={page.path} page={page}>
        <Link className="nav-row" to={page.path} aria-current={page.path === current.path ? "page" : undefined}>
          <PageIcon page={page} />
          <span>{page.title}</span>
        </Link>
      </PageActions>
    );
  }
  return (
    <nav className="workspace-nav" aria-label="Workspace">
      <div className="sidebar-top">
        <button className="tool" aria-label="Close sidebar" onClick={collapse}>
          <PanelLeft />
        </button>
        <a className="tool" aria-label="Email Anton" title="Email Anton" href={"mailto:" + links.email}>
          <Mail />
        </a>
        <Link className="tool" aria-label="Sign guestbook" title="Sign guestbook" to="/guestbook">
          <PenLine />
        </Link>
      </div>
      {children}
      <div className="quick-links">
        <Link to="/" className="nav-row" aria-current={current.path === "/" ? "page" : undefined}>
          <House />
          Home
        </Link>
        <Link to="/guestbook" className="tool" title="Guestbook" aria-label="Guestbook">
          <MessageCircle />
        </Link>
        <Link to="/#sec-news" className="tool" title="Latest news" aria-label="Latest news">
          <Newspaper />
        </Link>
      </div>
      <div className="nav-scroll">
        <Group title="Currently">
          <Link className="nav-row" to="/experience#xp-work">
            <BriefcaseBusiness />
            SWE Intern at SAP
          </Link>
          <Link className="nav-row" to="/experience#xp-edu">
            <GraduationCap />
            Data Science at SFU
          </Link>
        </Group>
        {!!favorites.length && (
          <Group title="Favorites">{favorites.map((path) => row(directory.get(path)!))}</Group>
        )}
        <Group title="Pages">
          <Link className="nav-row" to="/#sec-about">
            <UserRound />
            About me
          </Link>
          {pages.filter((page) => page !== home).map(row)}
        </Group>
        {!!recents.length && (
          <Group title="Recents" clear={clearRecents}>
            {recents.map((path) => row(directory.get(path)!))}
          </Group>
        )}
        <Group title="Projects">
          {featured.map(row)}
          <Link className="nav-row" to="/projects">
            ··· View all projects
          </Link>
        </Group>
        <Group title="Case studies">{casePages.map(row)}</Group>
        <Group title="Connect">
          {profiles.map(([name, href]) => (
            <a className="nav-row" key={name} href={href} target="_blank" rel="noreferrer">
              <ArrowUpRight />
              {name}
            </a>
          ))}
        </Group>
      </div>
      <div className="sidebar-account">
        <Link to="/">
          <img src={profile.avatar} alt="" />
          Anton Florendo
        </Link>
        <ThemeToggle />
      </div>
    </nav>
  );
}
