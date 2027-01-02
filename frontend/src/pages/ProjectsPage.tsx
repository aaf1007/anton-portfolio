import { useLocation, useSearchParams } from "react-router-dom";
import Projects from "@/components/workspace/Projects";
import ProjectItem from "@/components/site/ProjectItem";
import Stack from "@/components/site/Stack";
import { currentPage } from "@/lib/workspace";

export default function ProjectsPage() {
  const [params] = useSearchParams();
  const { pathname, search } = useLocation();
  const { project } = currentPage(pathname, search);
  if (project) return <ProjectItem project={project} />;
  return (
    <>
      <p className="ink-recruiter-sub">
        Things I’ve built — hackathon wins, client work, course projects, and late-night side projects.
      </p>
      <Stack selected={params.get("tech") ?? undefined} />
      <Projects />
    </>
  );
}
