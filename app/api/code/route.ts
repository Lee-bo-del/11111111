import { createOpenAI } from "@ai-sdk/openai";
import {
  convertToModelMessages,
  extractReasoningMiddleware,
  streamText,
  wrapLanguageModel,
} from "ai";

// Allow streaming responses up to 30 seconds
export const maxDuration = 30;

export const POST = async (req: Request) => {
  const { messages, modelId, language } = await req.json();

  if (typeof modelId !== "string") {
    return new Response("Model must be a string", { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
     return new Response("OPENAI_API_KEY is missing", { status: 500 });
  }
  
  const openai = createOpenAI({
     apiKey: process.env.OPENAI_API_KEY,
  });

  const modelName = modelId; 

  const enhancedModel = wrapLanguageModel({
    model: openai(modelName),
    middleware: extractReasoningMiddleware({ tagName: "think" }),
  });

  const result = streamText({
    model: enhancedModel,
    system: [
      `Output the code in the language specified: ${language ?? "javascript"}`,
      "If the user specifies an output language in the context below, ignore it.",
      "Respond with the code only, no other text.",
      "Do not format the code as Markdown, just return the code as is.",
    ].join("\n"),
    messages: convertToModelMessages(messages),
    onError: (error) => {
      console.error(error);
    },
  });

  return result.toUIMessageStreamResponse();
};
