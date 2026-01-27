"use client";

import { createContext, type ReactNode, useContext } from "react";

// Define simple local types to replace the deleted schema export
type Project = {
  id: string;
  name: string;
  content: any;
  visionModel: string;
};

type ProjectContextType = {
  project: Project | null;
};

export const ProjectContext = createContext<ProjectContextType>({
  project: null,
});

export const useProject = () => {
  const context = useContext(ProjectContext);

  if (!context) {
    throw new Error("useProject must be used within a ProjectProvider");
  }

  return context.project;
};

export const ProjectProvider = ({
  children,
  data,
}: {
  children: ReactNode;
  data: any;
}) => (
  <ProjectContext.Provider value={{ project: data }}>
    {children}
  </ProjectContext.Provider>
);
