import { AudioNode } from "./audio";
import { CodeNode } from "./code";
import { DropNode } from "./drop";
import { FileNode } from "./file";
import { ImageGenerateNode, ImageUploadNode } from "./image";
import { TextNode } from "./text";
import { TweetNode } from "./tweet";
import { VideoNode } from "./video";

export const nodeTypes = {
  "image-upload": ImageUploadNode,
  "image-generate": ImageGenerateNode,
  text: TextNode,
  drop: DropNode,
  video: VideoNode,
  audio: AudioNode,
  code: CodeNode,
  file: FileNode,
  tweet: TweetNode,
};
