import { useState } from "react";
import { Link } from "react-router-dom";
import { technologies, techPath } from "@/data/stack";
import { skills } from "@/data/portfolio";

export default function Stack({ selected }: { selected?: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="stack" aria-label="Filter projects by technology" role="group">
      {technologies.map(({ name, count }, i) => {
        if (!expanded && i >= 10 && name !== selected) return null;
        const skillName = name === "Tailwind CSS" ? "Tailwind" : name === "scikit-learn" ? "Scikit" : name;
        const Icon = skills.find((skill) => skill.name === skillName)?.icon;
        return (
          <Link
            key={name}
            to={selected === name ? "/projects" : techPath(name)}
            aria-current={selected === name ? "true" : undefined}
          >
            {Icon && <Icon aria-hidden />}
            {name} <span>{count}</span>
          </Link>
        );
      })}
      <button
        type="button"
        className="ink-link-action"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "show less" : "all technologies"}
      </button>
    </div>
  );
}
