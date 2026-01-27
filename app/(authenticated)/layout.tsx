import { ReactFlowProvider } from "@xyflow/react";
import type { ReactNode } from "react";
import { GatewayProvider } from "@/providers/gateway";

type AuthenticatedLayoutProps = {
  children: ReactNode;
};

const AuthenticatedLayout = ({ children }: AuthenticatedLayoutProps) => {
  return (
    <GatewayProvider>
      <ReactFlowProvider>{children}</ReactFlowProvider>
    </GatewayProvider>
  );
};

export default AuthenticatedLayout;
