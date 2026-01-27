import { useNodeConnections } from "@xyflow/react";
import { ImagePrimitive } from "./primitive";
import { ImageTransform } from "./transform";

export type ImageNodeProps = {
  type: string;
  data: {
    content?: {
      url: string;
      type: string;
    };
    generated?: {
      url: string;
      type: string;
    };
    size?: string;
    width?: number;
    height?: number;
    updatedAt?: string;
    model?: string;
    description?: string;
    instructions?: string;
  };
  id: string;
};

export const ImageUploadNode = (props: ImageNodeProps) => {
  return <ImagePrimitive {...props} title="图片上传" />;
};

export const ImageGenerateNode = (props: ImageNodeProps) => {
  return <ImageTransform {...props} title="图像生成" />;
};
