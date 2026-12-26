import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { crmStore } from "./crm-store";

export const lookupContactTool = tool(
  async ({ email }) => {
    const contact = crmStore.findContactByEmail(email);
    if (!contact) {
      return JSON.stringify({ found: false, email });
    }
    return JSON.stringify({ found: true, contact });
  },
  {
    name: "lookup_crm_contact",
    description:
      "Look up an existing lead or customer in the CRM by email address.",
    schema: z.object({
      email: z.string().email().describe("The customer email address"),
    }),
  }
);

export const updateLeadScoreTool = tool(
  async ({ email, scoreDelta, rationale }) => {
    const updated = crmStore.upsertLeadScore(email, scoreDelta);
    if (!updated) {
      return JSON.stringify({
        updated: false,
        error: "Contact not found in CRM",
      });
    }
    return JSON.stringify({ updated: true, contact: updated, rationale });
  },
  {
    name: "update_lead_score",
    description:
      "Adjust a contact's lead score (-30 to +30) based on buying intent or urgency.",
    schema: z.object({
      email: z.string().email(),
      scoreDelta: z.number().int().min(-30).max(30),
      rationale: z.string(),
    }),
  }
);

export const createDealTool = tool(
  async ({ email, title, amountEur }) => {
    const contact = crmStore.findContactByEmail(email);
    if (!contact) {
      return JSON.stringify({
        created: false,
        error: "Contact must exist before creating a deal.",
      });
    }
    const deal = crmStore.createDeal(contact.id, title, amountEur);
    return JSON.stringify({ created: true, deal, contact: contact.name });
  },
  {
    name: "create_crm_deal",
    description:
      "Create a qualified sales opportunity in the CRM for an existing contact.",
    schema: z.object({
      email: z.string().email(),
      title: z.string().min(3),
      amountEur: z.number().positive(),
    }),
  }
);

export const escalateToAgentTool = tool(
  async ({ contactEmail, reason, priority }) => {
    const ticket = crmStore.escalateToHuman(contactEmail, reason, priority);
    return JSON.stringify({ escalated: true, ticket });
  },
  {
    name: "escalate_to_human_agent",
    description:
      "Hand over the conversation to a human account executive or support specialist for Enterprise pricing, legal clauses, or explicit requests.",
    schema: z.object({
      contactEmail: z.string().email(),
      reason: z.string(),
      priority: z.enum(["normal", "high"]),
    }),
  }
);

export const crmTools = [
  lookupContactTool,
  updateLeadScoreTool,
  createDealTool,
  escalateToAgentTool,
];
