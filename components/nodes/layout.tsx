import { Handle, Position, useReactFlow } from "@xyflow/react";
import { SmartHandle } from "./smart-handle";
import {
  ChevronDownIcon,
  ChevronUpIcon,
  CodeIcon,
  CopyIcon,
  EyeIcon,
  TrashIcon,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useNodeOperations } from "@/providers/node-operations";
import { NodeToolbar } from "./toolbar";

type NodeLayoutProps = {
  children: ReactNode;
  id: string;
  data?: Record<string, unknown> & {
    model?: string;
    source?: string;
    generated?: object;
    isCollapsed?: boolean;
  };
  title: string;
  type: string;
  toolbar?: {
    tooltip?: string;
    children: ReactNode;
  }[];
  className?: string;
};

export const NodeLayout = ({
  children,
  type,
  id,
  data,
  toolbar,
  title,
  className,
}: NodeLayoutProps) => {
  const { deleteElements, setCenter, getNode, updateNode, updateNodeData } =
    useReactFlow();
  const { duplicateNode } = useNodeOperations();
  const [showData, setShowData] = useState(false);

  const handleFocus = () => {
    const node = getNode(id);

    if (!node) {
      return;
    }

    const { x, y } = node.position;
    const width = node.measured?.width ?? 0;

    setCenter(x + width / 2, y, {
      duration: 1000,
    });
  };

  const handleDelete = () => {
    deleteElements({
      nodes: [{ id }],
    });
  };

  const handleShowData = () => {
    setTimeout(() => {
      setShowData(true);
    }, 100);
  };

  const handleSelect = (open: boolean) => {
    if (!open) {
      return;
    }

    const node = getNode(id);

    if (!node) {
      return;
    }

    if (!node.selected) {
      updateNode(id, { selected: true });
    }
  };

  const handleCollapse = () => {
    updateNodeData(id, { isCollapsed: !data?.isCollapsed });
  };

  return (
    <>
      {type !== "drop" && Boolean(toolbar?.length) && (
        <NodeToolbar id={id} items={toolbar} />
      )}
      {type !== "file" &&
        type !== "tweet" &&
        type !== "image-upload" &&
        type !== "image-generate" && (
          <Handle position={Position.Left} type="target" />
        )}
      <ContextMenu onOpenChange={handleSelect}>
        <ContextMenuTrigger>
          <div className="relative size-full h-auto w-sm">
            {type !== "drop" && (
              <div className="absolute -top-2 right-0 left-0 flex shrink-0 -translate-y-full items-center justify-between">
                <p className="font-mono text-muted-foreground text-xs tracking-tighter">
                  {title}
                </p>
                <div className="flex items-center gap-1">
                  <button
                    className="flex size-4 items-center justify-center rounded-sm hover:bg-muted"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleCollapse();
                    }}
                    type="button"
                  >
                    {data?.isCollapsed ? (
                      <ChevronDownIcon className="text-muted-foreground" size={12} />
                    ) : (
                      <ChevronUpIcon className="text-muted-foreground" size={12} />
                    )}
                  </button>
                </div>
              </div>
            )}
            <div
              className={cn(
                "node-container flex size-full flex-col divide-y rounded-[28px] bg-card p-2 ring-1 ring-border transition-all",
                className,
                data?.isCollapsed && "h-auto p-1 rounded-full w-auto min-w-[150px]"
              )}
            >
              {!data?.isCollapsed && (
                <div className="overflow-hidden rounded-3xl bg-card">
                  {children}
                </div>
              )}
              {data?.isCollapsed && (
                 <div className="flex items-center justify-center px-4 py-2">
                    <p className="font-medium text-sm text-foreground/80">{title}</p>
                 </div>
              )}
            </div>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem onClick={() => duplicateNode(id)}>
            <CopyIcon size={12} />
            <span>复制</span>
          </ContextMenuItem>
          <ContextMenuItem onClick={handleFocus}>
            <EyeIcon size={12} />
            <span>聚焦</span>
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem onClick={handleDelete} variant="destructive">
            <TrashIcon size={12} />
            <span>删除</span>
          </ContextMenuItem>
          {process.env.NODE_ENV === "development" && (
            <>
              <ContextMenuSeparator />
              <ContextMenuItem onClick={handleShowData}>
                <CodeIcon size={12} />
                <span>显示数据</span>
              </ContextMenuItem>
            </>
          )}
        </ContextMenuContent>
      </ContextMenu>
      {type !== "video" && (
        <SmartHandle position={Position.Right} type="source" />
      )}
      <Dialog onOpenChange={setShowData} open={showData}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>节点数据</DialogTitle>
            <DialogDescription>
              节点数据{" "}
              <code className="rounded-sm bg-secondary px-2 py-1 font-mono">
                {id}
              </code>
            </DialogDescription>
          </DialogHeader>
          <pre className="overflow-x-auto rounded-lg bg-black p-4 text-sm text-white">
            {JSON.stringify(data, null, 2)}
          </pre>
        </DialogContent>
      </Dialog>
    </>
  );
};
