import { SiX } from "@icons-pack/react-simple-icons";
import {
  AudioWaveformIcon,
  CodeIcon,
  FileIcon,
  ImageIcon,
  TextIcon,
  VideoIcon,
} from "lucide-react";

export const nodeButtons = [
  {
    id: "text",
    label: "文本",
    icon: TextIcon,
  },
  {
    id: "image",
    label: "图片",
    icon: ImageIcon,
  },
  {
    id: "audio",
    label: "音频",
    icon: AudioWaveformIcon,
  },
  {
    id: "video",
    label: "视频",
    icon: VideoIcon,
  },
  {
    id: "code",
    label: "代码",
    icon: CodeIcon,
    data: {
      content: { language: "javascript" },
    },
  },
  {
    id: "file",
    label: "文件",
    icon: FileIcon,
  },
  {
    id: "tweet",
    label: "推文",
    icon: SiX,
  },
];
