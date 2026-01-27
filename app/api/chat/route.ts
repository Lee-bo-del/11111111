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
  const { messages, modelId } = await req.json();

  if (typeof modelId !== "string") {
    return new Response("Model must be a string", { status: 400 });
  }

  // Check if env var is set
  if (!process.env.OPENAI_API_KEY) {
     return new Response("OPENAI_API_KEY is missing", { status: 500 });
  }
  
  const openai = createOpenAI({
     apiKey: process.env.OPENAI_API_KEY,
  });

  // Map incoming modelId to actual provider model name if needed
  // For now assuming modelId from our static list matches OpenAI model names (e.g. "gpt-4o")
  const modelName = modelId; 

  const enhancedModel = wrapLanguageModel({
    model: openai(modelName),
    middleware: extractReasoningMiddleware({ tagName: "think" }),
  });

  const result = streamText({
    model: enhancedModel,
    system: [
      "You are a helpful assistant.",
    ].join("\n"),
    messages: convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse({
    sendReasoning: true,
    sendSources: true,
  });
};
