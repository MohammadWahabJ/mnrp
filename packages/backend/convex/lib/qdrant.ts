import {QdrantClient} from '@qdrant/qdrant-js';
import { ActionCtx, MutationCtx, QueryCtx } from '../_generated/server';
import { createTool } from '@convex-dev/agent';
import { z } from 'zod';
import { embedText } from './openai';

export function qdrantClient(): QdrantClient {
  return new QdrantClient({
    url: process.env.QDRANT_URL,
    apiKey: process.env.QDRANT_API_KEY,
    port: process.env.QDRANT_PORT ? parseInt(process.env.QDRANT_PORT) : undefined
  });
}

export function createQdrantSearchTool(
  collectionName: string,
  defaultLimit: number = 5,
  defaultFilter?: string
) {
  return createTool({
    description: `Search the ${collectionName} knowledge base for relevant information. Returns results with score and payload (JSON string that must be parsed).`,
    args: z.object({
      query: z.string().describe("The search query"),
      limit: z.number().optional().describe(`Number of results (default: ${defaultLimit})`),
      filter: z.string().optional().describe("Optional JSON filter criteria"),
    }),
    handler: async (ctx, args: { query: string; limit?: number; filter?: string }): Promise<Array<{ score: number; payload: string }>> => {
      const client = qdrantClient();
      
      // Validate collection exists
      const collections = await client.getCollections();
      if (!collections.collections.some(c => c.name === collectionName)) {
        throw new Error(`Collection ${collectionName} not found in Qdrant`);
      }
      
      // Embed query
      const embedding = await embedText(args.query);
      
      // Parse filter
      const filter = args.filter 
        ? JSON.parse(args.filter)
        : defaultFilter 
          ? JSON.parse(defaultFilter) 
          : undefined;
      
      // Search Qdrant
      const results = await client.search(collectionName, {
        vector: embedding,
        limit: args.limit ?? defaultLimit,
        filter,
        with_payload: true,
      });
      
      return results.map(r => ({
        score: r.score,
        payload: JSON.stringify(r.payload),
      }));
    },
  });
}
