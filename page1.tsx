"use client";

import { useState } from "react";
import { useChat } from "@ai-sdk/react";

const SAMPLE_PROMPTS = [
  "Check marco.conti@nordlogistics.it — he wants a €65,000 annual automation deal.",
  "Qualify elena@alpenstudio.de — she asked for a 20% discount and custom SLA.",
];

export default function CrmAgentPage() {
  const [input, setInput] = useState("");
  const { messages, sendMessage, status } = useChat();
  const isBusy = status === "submitted" || status === "streaming";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isBusy) return;
    setInput("");
    await sendMessage({ text });
  };

  return (
    <main className="min-h-screen bg-black text-white p-6 md:p-10 font-sans">
      <div className="max-w-3xl mx-auto flex flex-col gap-6">
        <header className="border-b border-neutral-800 pb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-neutral-400">
            Next.js · Vercel AI SDK · LangChain · OpenAI
          </p>
          <h1 className="text-2xl font-semibold mt-1">
            CRM Conversational Agent
          </h1>
        </header>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage({ text: prompt })}
              className="text-xs border border-neutral-700 bg-neutral-950 hover:border-white px-3 py-2 text-left transition"
            >
              {prompt}
            </button>
          ))}
        </div>

        <section className="border border-neutral-800 bg-neutral-950 p-4 min-h-[380px] flex flex-col gap-4">
          {messages.length === 0 && (
            <p className="text-sm text-neutral-500">
              Start a conversation or pick a CRM automation scenario above.
            </p>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`text-sm leading-relaxed p-3 border ${
                m.role === "user"
                  ? "border-white bg-neutral-900 ml-8"
                  : "border-neutral-800 bg-black mr-8"
              }`}
            >
              <div className="text-[10px] uppercase tracking-widest text-neutral-400 mb-1">
                {m.role}
              </div>
              {m.parts?.map((part, idx) =>
                part.type === "text" ? (
                  <p key={idx} className="whitespace-pre-wrap">
                    {part.text}
                  </p>
                ) : null
              )}
            </div>
          ))}
        </section>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g., Lookup marco.conti@nordlogistics.it and create a €65k deal..."
            className="flex-1 bg-black border border-neutral-700 px-3 py-2 text-sm focus:outline-none focus:border-white"
          />
          <button
            type="submit"
            disabled={isBusy}
            className="bg-white text-black px-5 py-2 text-sm font-medium disabled:opacity-40"
          >
            {isBusy ? "Running..." : "Send"}
          </button>
        </form>
      </div>
    </main>
  );
}
