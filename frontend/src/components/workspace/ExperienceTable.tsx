import { Calendar, ChevronRight, CircleChevronDown, ExternalLink, List, MapPin, Table2 } from "lucide-react";
import { Fragment, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { education, experience, leadership } from "@/data/portfolio";

const records = [
  ...experience.map((job) => ({ ...job, area: "Work" })),
  ...education.map((school) => ({
    org: school.school,
    role: school.program,
    dates: school.note,
    url: school.url,
    logo: school.logo,
    location: school.location,
    area: "School",
    stack: [],
    points: [],
    employmentType: undefined,
  })),
  ...leadership.map((job) => ({ ...job, area: "Leadership" })),
];

const views = [
  { name: "Table", id: undefined, homeId: undefined },
  { name: "Work", id: "xp-work", homeId: undefined },
  { name: "School", id: "xp-edu", homeId: "sec-education" },
  { name: "Leadership", id: "xp-lead", homeId: "sec-leadership" },
];

export default function ExperienceTable({ standalone = false }: { standalone?: boolean }) {
  const { hash } = useLocation();
  const [view, setView] = useState(
    views.find(({ id, homeId }) => (standalone ? id : homeId) === hash.slice(1))?.name ?? "Table",
  );
  const [expanded, setExpanded] = useState<string>();
  return (
    <section className="experience-table" aria-label="Experience">
      {!standalone && <h2 id="sec-experience">Experience</h2>}
      <div className="db-toolbar">
        <div className="view-tabs" role="group" aria-label="Experience view">
          {views.map(({ name, id, homeId }) => (
            <button
              key={name}
              id={standalone ? id : homeId}
              aria-pressed={view === name}
              onClick={() => setView(name)}
            >
              <Table2 />
              {name}
            </button>
          ))}
        </div>
        <Link className="db-primary" to={standalone ? "/resume" : "/experience"}>
          {standalone ? "Résumé" : "View all"} <ExternalLink />
        </Link>
      </div>
      <div className="db-scroll">
        <table>
          <thead>
            <tr>
              <th>Aa name</th>
              <th>
                <List /> role
              </th>
              <th>
                <CircleChevronDown /> area
              </th>
              <th>
                <Calendar /> dates
              </th>
              <th>
                <MapPin /> location
              </th>
            </tr>
          </thead>
          <tbody>
            {records
              .filter((job) => view === "Table" || view === job.area)
              .map((job) => {
                const id = job.org + job.role;
                const open = expanded === id;
                return (
                  <Fragment key={id}>
                    <tr>
                      <td>
                        <button aria-expanded={open} onClick={() => setExpanded(open ? undefined : id)}>
                          <ChevronRight />
                          {job.logo && <img src={job.logo} alt="" />}
                          {job.org}
                        </button>
                      </td>
                      <td>
                        {job.role}
                        {job.employmentType && " · " + job.employmentType}
                      </td>
                      <td>
                        <span className="chip" data-tag={job.area}>
                          {job.area}
                        </span>
                      </td>
                      <td>{job.dates}</td>
                      <td>{job.location ?? "—"}</td>
                    </tr>
                    {open && (
                      <tr>
                        <td colSpan={5} className="job-info">
                          {standalone && !job.points.length && (
                            <p>{[job.role, job.location].filter(Boolean).join(" · ")}</p>
                          )}
                          {job.points.map((point) => (
                            <p key={point}>{point}</p>
                          ))}
                          {!!job.stack.length && <p>{job.stack.join(" · ")}</p>}
                          {job.url && (
                            <a href={job.url} target="_blank" rel="noreferrer">
                              {job.org} ↗
                            </a>
                          )}
                          {!standalone && (
                            <Link to={"/experience#" + views.find((view) => view.name === job.area)?.id}>
                              View {job.area.toLowerCase()}
                            </Link>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
