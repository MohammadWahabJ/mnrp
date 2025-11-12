import { action } from "../_generated/server";
import { v } from "convex/values";
import { experimental_transcribe as transcribe } from "ai";
import { elevenlabs } from "@ai-sdk/elevenlabs";
import { checkUserAuthenticated } from "../helper";

export const transcribeAudio = action({
  args: {
    audio: v.bytes(),
    languageCode: v.optional(v.string()),
  },
  returns: v.string(),
  handler: async (ctx, args) => {
    await checkUserAuthenticated(ctx);
    
    try {
      const result = await transcribe({
        model: elevenlabs.transcription("scribe_v1"),
        audio: args.audio,
        providerOptions: {
          elevenlabs: {
            languageCode: args.languageCode ?? "de",
          },
        },
      });
      
      return result.text;
    } catch (error) {
      console.error("Transcription error:", error);
      throw new Error(`Transcription failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
});
