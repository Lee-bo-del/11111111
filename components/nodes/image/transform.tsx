import { Handle, Position, useReactFlow } from "@xyflow/react";
import {
  ClockIcon,
  DownloadIcon,
  Loader2Icon,
  PlayIcon,
  RotateCcwIcon,
} from "lucide-react";
import Image from "next/image";
import {
  type ChangeEventHandler,
  type ComponentProps,
  useCallback,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import { mutate } from "swr";
import { generateImageAction } from "@/app/actions/image/create";
import { editImageAction } from "@/app/actions/image/edit";
import { NodeLayout } from "@/components/nodes/layout";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { useAnalytics } from "@/hooks/use-analytics";
import { download } from "@/lib/download";
import { handleError } from "@/lib/error/handle";
import { imageModels } from "@/lib/models/image";
import { getImagesFromImageNodes, getTextFromTextNodes } from "@/lib/xyflow";
import { useProject } from "@/providers/project";
import { ModelSelector } from "../model-selector";
import type { ImageNodeProps } from ".";
import { ImageSizeSelector } from "./image-size-selector";

type ImageTransformProps = ImageNodeProps & {
  title: string;
};

const getDefaultModel = (models: typeof imageModels) => {
  const defaultModel = Object.entries(models).find(
    ([_, model]) => model.default
  );

  if (!defaultModel) {
    throw new Error("No default model found");
  }

  return defaultModel[0];
};

export const ImageTransform = ({
  data,
  id,
  type,
  title,
}: ImageTransformProps) => {
  const { updateNodeData, getNodes, getEdges } = useReactFlow();
  const [loading, setLoading] = useState(false);
  const project = useProject();
  // Legacy incomer check for model enabling - can be simplified or removed later as we force handle usage
  const hasIncomingImageNodes = true; 
  const modelId = data.model ?? getDefaultModel(imageModels);
  const analytics = useAnalytics();
  const selectedModel = imageModels[modelId];
  const size = data.size ?? selectedModel?.sizes?.at(0);

  const handleGenerate = useCallback(async () => {
    if (loading || !project?.id) {
      return;
    }

    // Gather inputs from all incoming edges
    const edges = getEdges();
    const nodes = getNodes();

    const incomingEdges = edges.filter((e) => e.target === id);
    
    // Sort edges to try to respect visual handles 'img-1', 'img-2' etc if present
    incomingEdges.sort((a, b) => {
       const getHandleIndex = (handle?: string | null) => {
           if (handle?.startsWith("img-")) {
               return parseInt(handle.replace("img-", ""));
           }
           return 999;
       };
       return getHandleIndex(a.targetHandle) - getHandleIndex(b.targetHandle);
    });

    const incomingNodes = incomingEdges
        .map((e) => nodes.find((n) => n.id === e.source))
        .filter((n) => n !== undefined);

    const imageNodes = getImagesFromImageNodes(incomingNodes);
    const textNodes = getTextFromTextNodes(incomingNodes);

    try {
      if (!(textNodes.length || imageNodes.length)) {
        throw new Error("No input provided");
      }

      setLoading(true);

      analytics.track("canvas", "node", "generate", {
        type,
        textPromptsLength: textNodes.length,
        imagePromptsLength: imageNodes.length,
        model: modelId,
        instructionsLength: data.instructions?.length ?? 0,
      });

      const response = imageNodes.length
        ? await editImageAction({
            images: imageNodes,
            instructions: data.instructions,
            nodeId: id,
            projectId: project.id,
            modelId,
            size,
          })
        : await generateImageAction({
            prompt: textNodes.join("\n"),
            modelId,
            instructions: data.instructions,
            nodeId: id,
            projectId: project.id,
            modelId,
            size,
          });

      if ("error" in response) {
        throw new Error(response.error);
      }

      updateNodeData(id, response.nodeData);

      toast.success("Image generated successfully");

      setTimeout(() => mutate("credits"), 5000);
    } catch (error) {
      handleError("Error generating image", error);
    } finally {
      setLoading(false);
    }
  }, [
    loading,
    project?.id,
    size,
    id,
    analytics,
    type,
    data.instructions,
    getEdges,
    modelId,
    getNodes,
    updateNodeData,
  ]);

  const handleInstructionsChange: ChangeEventHandler<HTMLTextAreaElement> = (
    event
  ) => updateNodeData(id, { instructions: event.target.value });

  // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: Complex toolbar configuration
  const toolbar = useMemo<ComponentProps<typeof NodeLayout>["toolbar"]>(() => {
    const availableModels = Object.fromEntries(
      Object.entries(imageModels).map(([key, model]) => [
        key,
        {
          ...model,
          disabled: hasIncomingImageNodes
            ? !model.supportsEdit
            : model.disabled,
        },
      ])
    );

    const items: ComponentProps<typeof NodeLayout>["toolbar"] = [
      {
        children: (
          <ModelSelector
            className="w-[200px] rounded-full"
            id={id}
            onChange={(value) => updateNodeData(id, { model: value })}
            options={availableModels}
            value={modelId}
          />
        ),
      },
    ];

    if (selectedModel?.sizes?.length) {
      items.push({
        children: (
          <ImageSizeSelector
            className="w-[200px] rounded-full"
            id={id}
            onChange={(value) => updateNodeData(id, { size: value })}
            options={selectedModel?.sizes ?? []}
            value={size ?? ""}
          />
        ),
      });
    }

    items.push(
      loading
        ? {
            tooltip: "生成中...",
            children: (
              <Button className="rounded-full" disabled size="icon">
                <Loader2Icon className="animate-spin" size={12} />
              </Button>
            ),
          }
        : {
            tooltip: data.generated?.url ? "重新生成" : "生成",
            children: (
              <Button
                className="rounded-full"
                disabled={loading || !project?.id}
                onClick={handleGenerate}
                size="icon"
              >
                {data.generated?.url ? (
                  <RotateCcwIcon size={12} />
                ) : (
                  <PlayIcon size={12} />
                )}
              </Button>
            ),
          }
    );

    if (data.generated) {
      items.push({
        tooltip: "下载",
        children: (
          <Button
            className="rounded-full"
            onClick={() => download(data.generated, id, "png")}
            size="icon"
            variant="ghost"
          >
            <DownloadIcon size={12} />
          </Button>
        ),
      });
    }

    if (data.updatedAt) {
      items.push({
        tooltip: `最后更新: ${new Intl.DateTimeFormat("en-US", {
          dateStyle: "short",
          timeStyle: "short",
        }).format(new Date(data.updatedAt))}`,
        children: (
          <Button className="rounded-full" size="icon" variant="ghost">
            <ClockIcon size={12} />
          </Button>
        ),
      });
    }

    return items;
  }, [
    modelId,
    hasIncomingImageNodes,
    id,
    updateNodeData,
    selectedModel?.sizes,
    size,
    loading,
    data.generated,
    data.updatedAt,
    handleGenerate,
    project?.id,
  ]);

  const aspectRatio = useMemo(() => {
    if (!data.size) {
      return "1/1";
    }

    const [width, height] = data.size.split("x").map(Number);
    return `${width}/${height}`;
  }, [data.size]);

  // Calculate visible image inputs
  const edges = getEdges();
  const incomingEdges = edges.filter((e) => e.target === id);
  const connectedImageHandles = incomingEdges
    .map((e) => e.targetHandle)
    .filter((h) => h?.startsWith("img-"))
    .map((h) => parseInt(h?.replace("img-", "") ?? "0"));

  const maxConnectedIndex = Math.max(0, ...connectedImageHandles);
  const visibleImageCount = Math.min(6, Math.max(2, maxConnectedIndex + 1));

  return (
    <NodeLayout data={data} id={id} title={title} toolbar={toolbar} type={type}>
      <div className="flex flex-col gap-4 p-4">
        {/* Prompt Section */}
        <div className="relative">
             <div className="absolute -left-5 top-2">
                <div className="relative flex items-center">
                    <Handle
                        className="!size-4 !bg-emerald-500 !border-2 !border-background"
                        id="text"
                        position={Position.Left}
                        style={{ top: "auto", left: 0 }}
                        type="target"
                    />
                </div>
             </div>
             <p className="mb-2 text-xs font-medium text-foreground">Prompt</p>
            <Textarea
                className="min-h-[100px] resize-none border-none bg-secondary/50 p-3 shadow-none focus-visible:ring-0"
                onChange={handleInstructionsChange}
                placeholder="输入提示词..."
                value={data.instructions ?? ""}
            />
        </div>

        {/* Reference Section */}
        <div className="relative">
            <p className="mb-2 text-xs font-medium text-foreground">参考源</p>
             <div className="absolute -left-5 top-7 flex flex-col gap-4">
                 {[...Array(visibleImageCount)].map((_, i) => (
                    <div key={i} className="relative flex items-center h-4">
                        <Handle
                            className="!size-4 !bg-blue-500 !border-2 !border-background"
                            id={`img-${i + 1}`}
                            position={Position.Left}
                            style={{ top: "auto", left: 0 }}
                            type="target"
                        />
                        <span className="absolute left-[-18px] text-[10px] font-bold text-foreground font-mono">
                            {i + 1}
                        </span>
                    </div>
                ))}
            </div>
            {/* Visual placeholders for references */}
             <div className="grid grid-cols-4 gap-2">
                 {[...Array(visibleImageCount)].map((_, i) => (
                    <div key={i} className="flex aspect-square items-center justify-center rounded-md border border-dashed bg-secondary/30">
                         <span className="text-xs text-muted-foreground">#{i+1}</span>
                    </div>
                 ))}
             </div>
        </div>
      </div>
    </NodeLayout>
  );
};
