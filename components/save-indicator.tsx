"use client";

import { Panel } from "@xyflow/react";
import { CheckIcon, Loader2Icon } from "lucide-react";
import { useSaveProject } from "@/hooks/use-save-project";
import { cn } from "@/lib/utils";
import { useProject } from "@/providers/project";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";

const getFormattedTime = (date: Date | undefined) => {
  if (!date) {
    return "从未";
  }

  const value = Math.round((date.getTime() - Date.now()) / 1000);
  const absoluteValue = Math.abs(value);

  if (absoluteValue < 60) return "刚刚";
  if (absoluteValue < 3600) return `${Math.round(absoluteValue / 60)} 分钟前`;
  if (absoluteValue < 86400) return `${Math.round(absoluteValue / 3600)} 小时前`;
  return `${Math.round(absoluteValue / 86400)} 天前`;
};

export const SaveIndicator = () => {
  const project = useProject();
  const [{ isSaving, lastSaved }] = useSaveProject();

  return (
    <Panel
      className={cn(
        "m-4 flex max-w-[46px] items-center justify-end gap-1 overflow-hidden whitespace-nowrap rounded-full border bg-card/90 p-3 drop-shadow-xs backdrop-blur-sm",
        "hover:max-w-none"
      )}
      position="bottom-right"
    >
      <Tooltip>
        <TooltipTrigger>
          {isSaving ? (
            <Loader2Icon
              className="shrink-0 animate-spin text-primary"
              size={16}
            />
          ) : (
            <CheckIcon className="shrink-0 text-primary" size={16} />
          )}
        </TooltipTrigger>
        <TooltipContent>
          上次保存{" "}
          {getFormattedTime(
            lastSaved ?? project?.updatedAt ?? project?.createdAt
          )}
        </TooltipContent>
      </Tooltip>
    </Panel>
  );
};
