"use client";

import { Panel, useReactFlow } from "@xyflow/react";
import { FoldVerticalIcon, UnfoldVerticalIcon } from "lucide-react";
import { memo, useState } from "react";
import { nodeButtons } from "@/lib/node-buttons";
import { useNodeOperations } from "@/providers/node-operations";
import { Separator } from "./ui/separator";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export const ToolbarInner = () => {
  const { getViewport, getNodes, setNodes } = useReactFlow();
  const { addNode } = useNodeOperations();
  const [isAllCollapsed, setIsAllCollapsed] = useState(false);

  const handleAddNode = (type: string, options?: Record<string, unknown>) => {
    // Get the current viewport
    const viewport = getViewport();

    // Calculate the center of the current viewport
    const centerX =
      -viewport.x / viewport.zoom + window.innerWidth / 2 / viewport.zoom;
    const centerY =
      -viewport.y / viewport.zoom + window.innerHeight / 2 / viewport.zoom;

    const position = { x: centerX, y: centerY };
    const { data: nodeData, ...rest } = options ?? {};

    addNode(type, {
      position,
      data: {
        ...(nodeData ? nodeData : {}),
      },
      ...rest,
    });
  };

  const handleCollapseAll = () => {
    setNodes((nodes) =>
      nodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          isCollapsed: !isAllCollapsed,
        },
      }))
    );
    setIsAllCollapsed(!isAllCollapsed);
  };

  return (
    <Panel
      className="m-4 flex items-center rounded-full border bg-card/90 p-1 drop-shadow-xs backdrop-blur-sm"
      position="bottom-center"
    >
      {nodeButtons.map((button) => {
        if (button.id === "image") {
          return (
            <DropdownMenu key={button.id}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <DropdownMenuTrigger asChild>
                    <Button
                      className="rounded-full"
                      size="icon"
                      variant="ghost"
                    >
                      <button.icon size={12} />
                    </Button>
                  </DropdownMenuTrigger>
                </TooltipTrigger>
                <TooltipContent>{button.label}</TooltipContent>
              </Tooltip>
              <DropdownMenuContent>
                <DropdownMenuItem onClick={() => handleAddNode("image-upload")}>
                  图片上传
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleAddNode("image-generate")}>
                  图像生成
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        }

        return (
          <Tooltip key={button.id}>
            <TooltipTrigger asChild>
              <Button
                className="rounded-full"
                onClick={() => handleAddNode(button.id, button.data)}
                size="icon"
                variant="ghost"
              >
                <button.icon size={12} />
              </Button>
            </TooltipTrigger>
            <TooltipContent>{button.label}</TooltipContent>
          </Tooltip>
        );
      })}
      <Separator className="mx-2 h-6" orientation="vertical" />
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            className="rounded-full"
            onClick={handleCollapseAll}
            size="icon"
            variant="ghost"
          >
            {isAllCollapsed ? (
              <UnfoldVerticalIcon size={12} />
            ) : (
              <FoldVerticalIcon size={12} />
            )}
          </Button>
        </TooltipTrigger>
        <TooltipContent>
          {isAllCollapsed ? "展开所有节点" : "收起所有节点"}
        </TooltipContent>
      </Tooltip>
    </Panel>
  );
};

export const Toolbar = memo(ToolbarInner);
