import { projects } from "./portfolio";

const tags = projects.flatMap((project) => project.stack);
export const technologies = [...new Set(tags)]
  .map((name) => ({ name, count: tags.filter((tag) => tag === name).length }))
  .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

export const techPath = (name: string) => "/projects?tech=" + encodeURIComponent(name);
