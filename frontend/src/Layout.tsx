import Presence from "@/components/site/Presence";
import Nav from "@/components/site/Nav";
import ThemeToggle from "@/components/site/ThemeToggle";
import { links, profile } from "@/data/portfolio";
import "@/styles/site.css";
import "@/styles/features.css";
import { useLayoutEffect } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function Layout() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const isLife = pathname === "/life" || pathname === "/photos";

  useLayoutEffect(() => {
    document.documentElement.dataset.route = isHome ? "home" : pathname.slice(1).split("/")[0];
  }, [isHome, pathname]);

  const containerClass = isHome
    ? "ink-container ink-container--home"
    : isLife
      ? "ink-container ink-container--wide"
      : "ink-container";

  return (
    <>
      <a href="#main" className="ink-skip">
        Skip to content
      </a>
      <main id="main" className={containerClass}>
        <Nav />
        <Outlet />
        <footer className="ink-footer-shell">
          <div className="ink-footer-grid">
            <div className="ink-footer-col ink-footer-brand">
              <div>
                <Link to="/" className="ink-footer-name">
                  {profile.name}
                </Link>
                <p className="ink-footer-tagline">
                  Data science at SFU &middot; Software engineer intern at SAP in {profile.location}.
                </p>
              </div>
              {!isHome && <Presence />}
              <div className="ink-footer-bottom">
                <p className="ink-footer-copy">&copy; {new Date().getFullYear()} {profile.name}</p>
                <ThemeToggle className="ink-footer-theme" />
              </div>
            </div>

            <div className="ink-footer-col">
              <h3 className="ink-footer-heading">Pages</h3>
              <ul className="ink-footer-list">
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/projects">Projects</Link>
                </li>
                <li><Link to="/now">Now</Link></li>
                <li><Link to="/log">Build log</Link></li>
                <li><Link to="/guestbook">Guestbook</Link></li>
                <li>
                  <Link to="/life">Life</Link>
                </li>
                <li>
                  <Link to="/recruiters">For Recruiters</Link>
                </li>
                <li>
                  <Link to={links.resume}>Resume</Link>
                </li>
              </ul>
            </div>

            <div className="ink-footer-col">
              <h3 className="ink-footer-heading">Connect</h3>
              <ul className="ink-footer-list">
                <li>
                  <a href={links.github} {...ext}>
                    GitHub
                  </a>
                </li>
                <li>
                  <a href={links.linkedin} {...ext}>
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a href={links.antSkills} {...ext}>
                    ant-skills
                  </a>
                </li>
                <li>
                  <a href={`mailto:${links.email}`}>Email</a>
                </li>
                <li>
                  <a href={links.resumePdf} {...ext}>
                    Resume (PDF)
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div aria-hidden="true" className="ink-footer-wordmark">
            <span className="ink-footer-wordmark-text">{profile.short}</span>
          </div>
        </footer>
      </main>
    </>
  );
}
