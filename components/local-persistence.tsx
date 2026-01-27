"use client";

import { useReactFlow } from "@xyflow/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

const LOCAL_STORAGE_KEY = "tersa-local-project-v1";

export function LocalPersistence() {
  const { toObject, setNodes, setEdges, setViewport } = useReactFlow();
  const [loaded, setLoaded] = useState(false);

  // 1. Load on mount
  useEffect(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        const flow = JSON.parse(saved);

        if (flow.nodes || flow.edges) {
          setNodes(flow.nodes || []);
          setEdges(flow.edges || []);

          if (flow.viewport) {
            setViewport(flow.viewport);
          }
          toast.success("Restored from local storage");
        }
      } catch (e) {
        console.error("Failed to load local project", e);
      }
    }
    setLoaded(true);
  }, [setNodes, setEdges, setViewport]);

  // 2. Auto-save every 2 seconds (if loaded)
  useEffect(() => {
    if (!loaded) return;

    const interval = setInterval(() => {
      const flow = toObject();
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(flow));
    }, 2000);

    return () => clearInterval(interval);
  }, [loaded, toObject]);

  return null;
}
