"use server";

import {
  type Experimental_GenerateImageResult,
  experimental_generateImage as generateImage,
} from "ai";
import OpenAI from "openai";
import { imageModels } from "@/lib/models/image";
import { parseError } from "@/lib/error/parse";

type GenerateImageActionProps = {
  prompt: string;
  nodeId: string;
  projectId: string; // Kept for interface compatibility, but unused
  modelId: string;
  instructions?: string;
  size?: string;
};

const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

export const generateImageAction = async ({
  prompt,
  modelId,
  instructions,
  nodeId,
  size,
}: GenerateImageActionProps) => {
  try {
    const model = imageModels[modelId];

    if (!model) {
      throw new Error("Model not found");
    }

    const provider = model.providers[0];
    let image: Experimental_GenerateImageResult["image"] | undefined;

    // Generate Image
    if (provider.model.modelId === "gpt-image-1") {
       // Fallback or specific logic for gpt-image-1 if needed, 
       // or just throw error as we might not have the custom wrapper anymore.
       // For simplicity in this local version, we assume standard AI SDK providers
       throw new Error("gpt-image-1 is not supported in local mode, please use DALL-E 3");
    } else {
      let aspectRatio: `${number}:${number}` | undefined;
      if (size) {
        const [width, height] = size.split("x").map(Number);
        const divisor = gcd(width, height);
        aspectRatio = `${width / divisor}:${height / divisor}` as any;
      }

      const generatedImageResponse = await generateImage({
        model: provider.model,
        prompt: [
          "Generate an image based on the following instructions and context.",
          "---",
          "Instructions:",
          instructions ?? "None.",
          "---",
          "Context:",
          prompt,
        ].join("\n"),
        size: size as any,
        aspectRatio,
      });

      image = generatedImageResponse.image;
    }

    if (!image) throw new Error("Failed to generate image");

    // Convert to Base64 Data URL (No Supabase Upload)
    const base64String = Buffer.from(image.uint8Array).toString("base64");
    const url = `data:${image.mediaType};base64,${base64String}`;

    // Optional: Describe the image (Vision)
    // We hardcode the model here since we can't fetch project settings
    let description = "Generated Image"; 
    try {
        const openai = new OpenAI();
        const response = await openai.chat.completions.create({
          model: "gpt-4o", 
          messages: [
            {
              role: "user",
              content: [
                { type: "text", text: "Describe this image concisely." },
                {
                  type: "image_url",
                  image_url: { url },
                },
              ],
            },
          ],
        });
        description = response.choices.at(0)?.message.content || description;
    } catch (e) {
        console.warn("Vision description failed, skipping:", e);
    }

    // Return data for the frontend to update state
    const newData = {
      updatedAt: new Date().toISOString(),
      generated: {
        url: url,
        type: image.mediaType,
      },
      description,
    };

    return {
      nodeData: newData,
    };

  } catch (error) {
    const message = parseError(error);
    return { error: message };
  }
};
