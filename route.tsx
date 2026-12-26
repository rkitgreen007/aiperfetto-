import { ChatOpenAI } from "@langchain/openai";
import { SystemMessage } from "@langchain/core/messages";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { toBaseMessages, toUIMessageStream } from "@ai-sdk/langchain";
import { createUIMessageStreamResponse, type UIMessage } from "ai";
import { crmTools } from "@/lib/crm-tools";

export const maxDuration = 60;

const SYSTEM_PROMPT = `You are a Cognigy-style enterprise conversational AI agent for CRM automation.
Follow this deterministic workflow:
1. When a user shares an email, always call lookup_crm_contact first.
2. If buying intent is clear (budget, timeline, seats), update_lead_score and propose or create_crm_deal.
3. For custom SLAs, Enterprise discounts over 15%, legal reviews, or requests to talk to a person, call escalate_to_human_agent with priority="high".
4. Keep replies concise, structured, and transparent about every CRM action taken.`;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const llm = new ChatOpenAI({
    model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
    temperature: 0.2,
    streaming: true,
  });

  const agent = createReactAgent({
    llm,
    tools: crmTools,
    messageModifier: new SystemMessage(SYSTEM_PROMPT),
  });

  const langchainMessages = await toBaseMessages(messages);

  const eventStream = agent.streamEvents(
    { messages: langchainMessages },
    { version: "v2" }
  );

  return createUIMessageStreamResponse({
    stream: toUIMessageStream(eventStream),
  });
}
