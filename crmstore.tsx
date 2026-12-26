export interface Contact {
  id: string;
  name: string;
  email: string;
  company: string;
  tier: "SMB" | "Mid-Market" | "Enterprise";
  leadScore: number;
}

export interface Deal {
  id: string;
  contactId: string;
  title: string;
  amountEur: number;
  stage: "Qualification" | "Discovery" | "Proposal" | "Escalated";
}

export interface EscalationTicket {
  id: string;
  contactEmail: string;
  reason: string;
  priority: "normal" | "high";
  createdAt: string;
}

const contacts: Contact[] = [
  {
    id: "cnt_101",
    name: "Marco Conti",
    email: "marco.conti@nordlogistics.it",
    company: "Nord Logistics SpA",
    tier: "Enterprise",
    leadScore: 82,
  },
  {
    id: "cnt_102",
    name: "Elena Weber",
    email: "elena@alpenstudio.de",
    company: "AlpenStudio GmbH",
    tier: "Mid-Market",
    leadScore: 54,
  },
];

const deals: Deal[] = [];
const tickets: EscalationTicket[] = [];

export const crmStore = {
  findContactByEmail(email: string): Contact | undefined {
    return contacts.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase()
    );
  },

  upsertLeadScore(email: string, delta: number): Contact | null {
    const contact = this.findContactByEmail(email);
    if (!contact) return null;
    contact.leadScore = Math.max(0, Math.min(100, contact.leadScore + delta));
    return contact;
  },

  createDeal(contactId: string, title: string, amountEur: number): Deal {
    const deal: Deal = {
      id: `deal_${Math.random().toString(36).slice(2, 8)}`,
      contactId,
      title,
      amountEur,
      stage: amountEur >= 50000 ? "Discovery" : "Qualification",
    };
    deals.push(deal);
    return deal;
  },

  escalateToHuman(
    contactEmail: string,
    reason: string,
    priority: "normal" | "high"
  ): EscalationTicket {
    const ticket: EscalationTicket = {
      id: `tkt_${Math.random().toString(36).slice(2, 8)}`,
      contactEmail,
      reason,
      priority,
      createdAt: new Date().toISOString(),
    };
    tickets.push(ticket);
    return ticket;
  },

  snapshot() {
    return { contacts, deals, tickets };
  },
};
