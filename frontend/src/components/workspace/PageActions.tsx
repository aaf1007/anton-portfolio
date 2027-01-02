import { ContextMenu, DropdownMenu } from "radix-ui";
import { ExternalLink, Link2, Star, Ellipsis, Code2, BookOpen, Globe } from "lucide-react";
import { Link } from "react-router-dom";
import type { ReactElement } from "react";
import type { Page } from "@/lib/workspace";
import { useWorkspace } from "./state";

export function Favorite({ page }: { page: Page }) {
  const { favorites, favorite } = useWorkspace();
  const saved = favorites.includes(page.path);
  const label = saved ? "Remove from favorites" : "Add to favorites";
  return (
    <button
      className="tool favorite"
      aria-pressed={saved}
      aria-label={label}
      title={label}
      onClick={() => favorite(page)}
    >
      <Star fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

export function PageActions({ page, children }: { page: Page; children?: ReactElement }) {
  const { favorites, favorite, copy } = useWorkspace();
  const { project, path } = page;
  const Menu = children ? ContextMenu : DropdownMenu;
  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        {children ?? (
          <button className="tool" aria-label={"More actions for " + page.title}>
            <Ellipsis />
          </button>
        )}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content className="page-menu" collisionPadding={8}>
          <Menu.Item asChild>
            <Link to={path} target="_blank" rel="noopener noreferrer">
              <ExternalLink />
              Open in new tab
            </Link>
          </Menu.Item>
          <Menu.Item onSelect={() => copy(path)}>
            <Link2 />
            Copy link
          </Menu.Item>
          <Menu.Item onSelect={() => favorite(page)}>
            <Star />
            {favorites.includes(path) ? "Remove from favorites" : "Add to favorites"}
          </Menu.Item>
          {project?.caseStudy && project.caseStudy !== path && (
            <Menu.Item asChild>
              <Link to={project.caseStudy}>
                <BookOpen />
                Read case study
              </Link>
            </Menu.Item>
          )}
          {project?.live && (
            <Menu.Item asChild>
              <a href={project.live} target="_blank" rel="noreferrer">
                <Globe />
                Visit project
              </a>
            </Menu.Item>
          )}
          {project?.github && (
            <Menu.Item asChild>
              <a href={project.github} target="_blank" rel="noreferrer">
                <Code2 />
                View source
              </a>
            </Menu.Item>
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

export function PageTools({ page }: { page: Page }) {
  const { copy } = useWorkspace();
  return (
    <>
      <button className="tool" title="Copy link" aria-label="Copy link" onClick={() => copy(page.path)}>
        <Link2 />
      </button>
      <Favorite page={page} />
      <PageActions page={page} />
    </>
  );
}
