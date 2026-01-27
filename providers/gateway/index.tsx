import type { ReactNode } from "react";
import { GatewayProviderClient } from "./client";

type GatewayProviderProps = {
  children: ReactNode;
};

// Static model definition to replace Gateway
const localModels: any[] = [
  {
    id: "gemini-3-pro-preview",
    name: "Gemini 3 Pro Preview",
    modelType: "language",
    specification: { provider: "google", model: "gemini-3-pro-preview" },
    model_id: "gemini-3-pro-preview",
    default: true,
  },
  {
    id: "gemini-3-flash-preview",
    name: "Gemini 3 Flash Preview",
    modelType: "language",
    specification: { provider: "google", model: "gemini-3-flash-preview" },
    model_id: "gemini-3-flash-preview",
  }
];

export const GatewayProvider = ({ children }: GatewayProviderProps) => {
  const textModels = localModels.filter((model) => model.modelType === "language");

  return (
    <GatewayProviderClient models={textModels}>
      {children}
    </GatewayProviderClient>
  );
};
