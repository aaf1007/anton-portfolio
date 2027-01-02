import { ArrowDownAZ, ArrowUpDown, Grid2X2, List, ListFilter, Search, Table2, X } from "lucide-react";
import { Popover } from "radix-ui";
import { useRef, type ReactNode } from "react";

type ToolbarProps = {
  subject: "project" | "photo";
  view: string;
  setView: (view: string) => void;
  search?: string;
  setSearch: (query?: string) => void;
  alphabetical: boolean;
  setAlphabetical: (active: boolean) => void;
  filtered: boolean;
  filters: ReactNode;
  children: ReactNode;
};

export default function DatabaseToolbar({
  subject,
  view,
  setView,
  search,
  setSearch,
  alphabetical,
  setAlphabetical,
  filtered,
  filters,
  children,
}: ToolbarProps) {
  const trigger = useRef<HTMLButtonElement>(null);
  const label = subject === "photo" ? "Photo view" : "Project view";
  const closeSearch = () => {
    setSearch(undefined);
    trigger.current?.focus();
  };
  return (
    <>
      <div className="db-toolbar">
        <div className="view-tabs" role="group" aria-label={label}>
          {Object.entries({ Gallery: Grid2X2, List, Table: Table2 }).map(([name, Icon]) => (
            <button key={name} aria-pressed={view === name} onClick={() => setView(name)}>
              <Icon />
              {name === "Gallery" ? "Gallery view" : name}
            </button>
          ))}
        </div>
        <div className="db-actions">
          <Popover.Root>
            <Popover.Trigger
              className="tool"
              title={"Filter " + subject + "s"}
              aria-label={"Filter " + subject + "s"}
              data-active={filtered}
            >
              <ListFilter />
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content className="filter-panel" align="end" collisionPadding={8}>
                {filters}
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
          <button
            className="tool"
            aria-label="Sort alphabetically"
            title={alphabetical ? "Restore original order" : "Sort A–Z"}
            aria-pressed={alphabetical}
            onClick={() => setAlphabetical(!alphabetical)}
          >
            {alphabetical ? <ArrowDownAZ /> : <ArrowUpDown />}
          </button>
          <button
            className="tool"
            ref={trigger}
            title={"Search " + subject + "s"}
            aria-label={"Search " + subject + "s"}
            aria-expanded={search !== undefined}
            onClick={() => (search === undefined ? setSearch("") : closeSearch())}
          >
            <Search />
          </button>
          {children}
        </div>
      </div>
      {search !== undefined && (
        <div className="db-search">
          <Search />
          <input
            autoFocus
            type="search"
            placeholder={"Search " + subject + "s…"}
            aria-label={"Find a " + subject}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") closeSearch();
            }}
          />
          <button className="tool" aria-label="Close search" onClick={closeSearch}>
            <X />
          </button>
        </div>
      )}
    </>
  );
}
