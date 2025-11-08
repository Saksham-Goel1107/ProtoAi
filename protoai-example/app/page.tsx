"use client";

import React, { useState, FormEvent } from "react";
import Header from "./components/Header";
import PromptButtons from "./components/PromptButtons";
import ChatBox from "./components/ChatBox";
import { Message } from "./components/types";

const Page: React.FC = () => {
  const [name] = useState<string>("");
  const [query, setQuery] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [checkPrompt, setCheckPrompt] = useState<boolean>(true); // ✅ moved state, still here

  const handleSend = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now(),
      text: query.trim(),
      from: "user",
    };

    setMessages((prev) => [...prev, userMessage]);
    setQuery("");
    setIsLoading(true);
    setError("");

    try {
      // Step 1: Send to Gemini API
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          model: "gemini-2.5-flash",
        }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Failed to get response");

      let finalText = data.text;

      // Step 2: If toggle is ON → Validate via checkPrompt API
      if (checkPrompt) {
        const checkResponse = await fetch("/api/check-prompt", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: finalText }),
        });

        const checkData = await checkResponse.json();

        if (!checkResponse.ok) throw new Error(checkData.error || "Validation failed");

        if (!checkData.valid) {
          // ❌ Not following system prompt
          finalText =
            "I'm here to help you with questions about the ThinkAI website. How can I assist you with our website today?";
        }
      }

      // Step 3: Add assistant message
      const assistantMessage: Message = {
        id: Date.now() + 1,
        text: finalText,
        from: "assistant",
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error("Error:", err);
      setError(err.message || "Failed to send message");
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: `Error: ${err.message || "Failed to get response. Please try again."}`,
          from: "assistant",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white font-inter flex flex-col">
      <div className="w-full max-w-full mx-auto flex flex-col min-h-screen px-4 sm:px-6 py-4 sm:py-6">
        {/* Top Navbar */}
        <div className="flex items-center justify-between shrink-0 mb-2 sm:mb-4">
          <div className="text-gray-300 font-semibold text-lg flex items-center gap-2">
            ThinkAI
          </div>
          <div className="w-8 h-8 bg-neutral-800 rounded-full flex items-center justify-center text-gray-300 font-medium">
            M
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 flex flex-col items-center justify-end min-h-0">
          <div className="w-full max-w-3xl space-y-4 mb-4">
            <Header userName={name} />
            <PromptButtons setQuery={setQuery} />
          </div>

          <div className="w-full max-w-3xl">
            <ChatBox
              query={query}
              setQuery={setQuery}
              messages={messages}
              handleSend={handleSend}
              isLoading={isLoading}
              checkPrompt={checkPrompt} // ✅ pass state
              setCheckPrompt={setCheckPrompt} // ✅ pass setter
            />
            {error && (
              <div className="mt-2 text-xs text-red-400 font-inter text-center">
                {error}
              </div>
            )}

            <div className="mt-2 sm:mt-3 text-right text-xs text-gray-500 font-inter">
              Use{" "}
              <kbd className="px-1 py-0.5 bg-neutral-800 rounded text-gray-400">
                shift + return
              </kbd>{" "}
              for new line
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Page;
