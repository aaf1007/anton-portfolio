import { useCallback, useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { Globe, Menu, PanelLeft, Share2 } from "lucide-react";
import { Dialog, DropdownMenu } from "radix-ui";
import Commands from "@/components/site/Commands";
import Nav, { PageIcon } from "@/components/site/Nav";
import Presence from "@/components/site/Presence";
import { PageTools } from "@/components/workspace/PageActions";
import { WorkspaceContext, useWorkspace } from "@/components/workspace/state";
import { currentPage, home, projectIndex, usePreference, type Page } from "@/lib/workspace";
import { profile } from "@/data/portfolio";
import "@/styles/site.css";
import "@/styles/features.css";
import "@/styles/workspace.css";
import "@/styles/database.css";

const mobile = matchMedia("(max-width: 840px)");
function subscribe(listener: () => void) {
  mobile.addEventListener("change", listener);
  return () => mobile.removeEventListener("change", listener);
}
const clampWidth = (width: number) => Math.min(380, Math.max(200, width));

function Share({ page }: { page: Page }) {
  const { copy } = useWorkspace();
  const url = new URL(page.path, location.origin).href;
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className="tool share" aria-label="Share">
        <Globe />
        <span>Share</span>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content className="page-menu" collisionPadding={8}>
          <DropdownMenu.Item onSelect={() => copy(page.path)}>Copy page link</DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <a href={"mailto:?subject=" + encodeURIComponent(page.title) + "&body=" + encodeURIComponent(url)}>
              Share by email
            </a>
          </DropdownMenu.Item>
          {typeof navigator.share === "function" && (
            <DropdownMenu.Item
              onSelect={() => void navigator.share({ title: page.title, url }).catch(() => {})}
            >
              <Share2 />
              More options
            </DropdownMenu.Item>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

function MobileSidebar({ page }: { page: Page }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger className="tool" aria-label="Open sidebar">
        <Menu />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="drawer-overlay" />
        <Dialog.Content className="mobile-drawer" aria-describedby={undefined}>
          <Dialog.Title className="ink-sr">Workspace</Dialog.Title>
          <Nav current={page} collapse={() => setOpen(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Shell({ page }: { page: Page }) {
  const compact = useSyncExternalStore(subscribe, () => mobile.matches);
  const [collapsed, setCollapsed] = usePreference("collapsed", false);
  const [width, setWidth] = usePreference("width", 234);
  const { key } = useLocation();
  const { visit } = useWorkspace();
  const showSidebar = !compact && !collapsed;
  const wide = ["/", "/life", "/projects", "/experience"].includes(page.path);
  const isHome = page === home;
  const cover = isHome ? "/workspace-cover.png" : page.cover;
  useEffect(() => {
    visit(page.path);
    document.title = isHome ? "Anton Florendo" : page.title + " · Anton Florendo";
    document.documentElement.dataset.route = isHome ? "home" : page.path.split(/[/?]/)[1];
  }, [page.path, page.title, visit, isHome]);

  return (
    <div
      className="workspace"
      style={{ "--sidebar": showSidebar ? clampWidth(width) + "px" : "0px" } as CSSProperties}
    >
      <a href="#main" className="ink-skip">
        Skip to content
      </a>
      {showSidebar && (
        <aside className="sidebar">
          <Nav current={page} collapse={() => setCollapsed(true)}>
            <Commands />
          </Nav>
          <div
            className="resize-handle"
            role="separator"
            tabIndex={0}
            aria-label="Sidebar width"
            aria-orientation="vertical"
            aria-valuemin={200}
            aria-valuemax={380}
            aria-valuenow={clampWidth(width)}
            onPointerDown={(event) => event.currentTarget.setPointerCapture(event.pointerId)}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) setWidth(clampWidth(event.clientX));
            }}
            onDoubleClick={() => setWidth(234)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                event.preventDefault();
                setWidth(clampWidth(width + (event.key === "ArrowRight" ? 10 : -10)));
              }
            }}
          />
        </aside>
      )}
      <header className="page-bar">
        {compact ? (
          <MobileSidebar key={key} page={page} />
        ) : (
          collapsed && (
            <button className="tool" aria-label="Open sidebar" onClick={() => setCollapsed(false)}>
              <PanelLeft />
            </button>
          )
        )}
        <nav aria-label="Breadcrumb" className="crumbs">
          {page !== home && (
            <>
              <Link to="/">
                <PageIcon page={home} />
                anton
              </Link>
              <span>/</span>
            </>
          )}
          {page.project && (
            <>
              <Link to="/projects">{projectIndex.title}</Link>
              <span>/</span>
            </>
          )}
          <span aria-current="page">
            <PageIcon page={page} />
            <span>{page.title}</span>
          </span>
        </nav>
        <div className="page-controls">
          {!showSidebar && <Commands />}
          <Presence />
          <Share page={page} />
          <PageTools page={page} />
        </div>
      </header>
      <main id="main" className={wide ? "document wide" : "document"}>
        {cover && (
          <div className={isHome ? "page-cover" : "page-cover photo-cover"}>
            <img src={cover} alt="" />
          </div>
        )}
        <div className="document-body">
          {isHome ? (
            <img className="page-avatar" src={profile.avatar} alt={profile.name} />
          ) : (
            <page.icon className="document-icon" aria-hidden />
          )}
          <h1>{page.title}</h1>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default function Layout() {
  const { pathname, search } = useLocation();
  const [favorites, setFavorites] = usePreference<string[]>("favorites", ["/"]);
  const [recents, setRecents] = usePreference<string[]>("recents", []);
  const [notice, setNotice] = useState("");
  const visit = useCallback(
    (path: string) => {
      setRecents((list) =>
        list[0] === path ? list : [path, ...list.filter((item) => item !== path)].slice(0, 6),
      );
    },
    [setRecents],
  );
  function favorite({ path }: Page) {
    setFavorites((list) => (list.includes(path) ? list.filter((item) => item !== path) : [...list, path]));
  }
  async function copy(path: string) {
    const url = new URL(path, location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
      setNotice("Link copied");
    } catch {
      setNotice(url);
    }
  }
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  return (
    <WorkspaceContext.Provider
      value={{ favorites, favorite, recents, visit, copy, clearRecents: () => setRecents([]) }}
    >
      <Shell page={currentPage(pathname, search)} />
      {notice && (
        <div className="copy-status" role="status">
          {notice}
        </div>
      )}
    </WorkspaceContext.Provider>
  );
}
