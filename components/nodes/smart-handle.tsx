import {
  Handle,
  type HandleProps,
  useHandleConnections,
  useReactFlow,
} from "@xyflow/react";
import { PlusIcon } from "lucide-react";

export const SmartHandle = (props: HandleProps) => {
  const connections = useHandleConnections({
    type: props.type,
    id: props.id,
  });
  const { zoomIn } = useReactFlow();

  const isConnected = connections.length > 0;

  return (
    <div className="relative">
      <Handle
        {...props}
        className={`!border-2 !border-background transition-all ${
          !isConnected && props.type === "source"
            ? "!size-6 !bg-primary"
            : "!size-4 !bg-border"
        } ${props.className}`}
      >
        {!isConnected && props.type === "source" && (
          <div className="flex size-full items-center justify-center">
            <PlusIcon className="size-3 text-primary-foreground" />
          </div>
        )}
      </Handle>
    </div>
  );
};
