import { openai } from "@ai-sdk/openai";
import { Agent } from "@convex-dev/agent";
import { components } from "../../../_generated/api";


// The prompt should be the public agent prompt fetched from the database

export const publicAgent = new Agent(components.agent, {
    languageModel: openai.chat("gpt-4o-mini"),
    name: "Public Agent",
    instructions: "You are a public helpdesk agent. You are here to help the citizen with their questions.",
});
