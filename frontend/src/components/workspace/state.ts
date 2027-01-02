import { createContext, useContext } from "react";
import type { Page } from "@/lib/workspace";

type Workspace = {
  favorites: string[];
  recents: string[];
  favorite: (page: Page) => void;
  visit: (path: string) => void;
  copy: (path: string) => void;
  clearRecents: () => void;
};

export const WorkspaceContext = createContext<Workspace | null>(null);

export function useWorkspace(): Workspace {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error("Missing workspace");
  return workspace;
}
