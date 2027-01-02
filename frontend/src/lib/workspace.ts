import courtsCover from "@/assets/gallery/courts.jpg";
import { useEffect, useState } from "react";
import {
  BookOpen,
  BriefcaseBusiness,
  Camera,
  FileText,
  Pin,
  LayoutGrid,
  Home,
  MessageCircle,
  FileUser,
  type LucideIcon,
} from "lucide-react";
import { projects, type Project } from "@/data/portfolio";

export type Page = {
  title: string;
  path: string;
  icon: LucideIcon;
  cover?: string;
  project?: Project;
};

export const home: Page = { title: "anton", path: "/", icon: Home };
export const projectIndex: Page = {
  title: "Projects",
  path: "/projects",
  icon: LayoutGrid,
  cover: "/hero.jpg",
};
export const pages: Page[] = [
  home,
  { title: "Experience", path: "/experience", icon: BriefcaseBusiness },
  projectIndex,
  { title: "Life", path: "/life", icon: Camera, cover: courtsCover },
  { title: "Guestbook", path: "/guestbook", icon: MessageCircle },
  { title: "For recruiters", path: "/recruiters", icon: Pin },
  { title: "Résumé", path: "/resume", icon: FileUser },
];

export const projectPage = (project: Project): Page => ({
  title: project.title,
  icon: FileText,
  project,
  path: "/projects?project=" + encodeURIComponent(project.title),
});

export const casePages: Page[] = projects.flatMap((project) =>
  project.caseStudy ? [{ title: project.title, path: project.caseStudy, icon: BookOpen, project }] : [],
);

export const directory = new Map(
  [...pages, ...casePages, ...projects.map(projectPage)].map((page) => [page.path, page]),
);

export function currentPage(pathname: string, search: string): Page {
  const key = new URLSearchParams(search).get("project");
  const project =
    pathname === "/projects" && key && projects.find((p) => p.title === key || p.aliases?.includes(key));
  return project ? projectPage(project) : (directory.get(pathname) ?? home);
}

export function usePreference<T>(name: string, initial: T) {
  const key = "anton.workspace." + name;
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) ?? "null");
      if (Array.isArray(initial)) return Array.isArray(saved) ? saved.filter((p) => directory.has(p)) : initial;
      return typeof saved === typeof initial ? saved : initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* Keep the workspace usable when storage is disabled. */
    }
  }, [key, value]);
  return [value, setValue] as const;
}
