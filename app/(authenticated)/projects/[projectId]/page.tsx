import type { Metadata } from "next";
import { Suspense } from "react";
import { Canvas } from "@/components/canvas";
import { Controls } from "@/components/controls";
import { Reasoning } from "@/components/reasoning";
import { SaveIndicator } from "@/components/save-indicator";
import { Toolbar } from "@/components/toolbar";
import { TopLeft } from "@/components/top-left";
import { TopRight } from "@/components/top-right";
import { ProjectProvider } from "@/providers/project";
import { LocalPersistence } from "@/components/local-persistence";

export const metadata: Metadata = {
  title: "Tersa Local",
  description: "Local AI Workflow",
};

// Mock data
const defaultProject = {
  id: "local-project",
  name: "Local Playground",
  transcriptionModel: "whisper-1",
  visionModel: "gpt-4-vision-preview",
  createdAt: new Date(),
  updatedAt: new Date(),
  userId: "local-user",
  image: null,
  members: [],
  welcomeProject: false,
  content: {
    nodes: [],
    edges: [],
    viewport: { x: 0, y: 0, zoom: 1 },
  },
};

type ProjectProps = {
  params: Promise<{
    projectId: string;
  }>;
};

const Project = async ({ params }: ProjectProps) => {
  const { projectId } = await params;

  return (
    <div className="flex h-screen w-screen items-stretch overflow-hidden">
      <div className="relative flex-1">
        <ProjectProvider data={defaultProject}>
          <Canvas>
            <LocalPersistence />
            <Controls />
            <Toolbar />
            <SaveIndicator />
          </Canvas>
        </ProjectProvider>
        <Suspense fallback={null}>
          <TopLeft id={projectId} />
        </Suspense>
        <Suspense fallback={null}>
          <TopRight id={projectId} />
        </Suspense>
      </div>
      <Reasoning />
    </div>
  );
};

export default Project;
