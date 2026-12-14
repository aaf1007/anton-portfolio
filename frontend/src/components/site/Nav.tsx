import Commands from "./Commands";
import ThemeToggle from "@/components/site/ThemeToggle";
import { links, profile } from "@/data/portfolio";
import { Link, NavLink } from "react-router-dom";

const navItems = [
  { to: "/projects", label: "Projects" },
  { to: "/now", label: "Now" },
  { to: "/log", label: "Build log" },
  { to: "/life", label: "Life" },
  { to: "/recruiters", label: "For Recruiters" },
];

export default function Nav() {
  return (
    <header className="ink-title">
      <h1 className="ink-title-h1">
        <Link to="/" className="ink-title-name">
          {profile.name}
        </Link>
      </h1>
      <nav aria-label="Main" className="ink-title-nav">
        {navItems.map((item) => (
          <NavLink key={item.to} to={item.to} className="ink-title-link">
            {item.label}
          </NavLink>
        ))}
        <a
          href={links.github}
          target="_blank"
          rel="noopener noreferrer"
          className="ink-title-link"
        >
          GitHub
        </a>
        <a
          href={links.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="ink-title-link"
        >
          LinkedIn
        </a>
      </nav>
      <div className="nav-tools"><Commands /><ThemeToggle /></div>
    </header>
  );
}
