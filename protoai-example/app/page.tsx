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

  const handleSend = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;

    const newMsg: Message = { id: Date.now(), text: query.trim(), from: "user" };
    setMessages((prev) => [...prev, newMsg]);
    setQuery("");

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: "This is a mock ThinkAI response.",
          from: "assistant",
        },
      ]);
    }, 600);
  };

  return (
    <main className="h-screen bg-neutral-950 text-white font-inter flex flex-col overflow-hidden">
      <div className="w-full max-w-full mx-auto flex flex-col h-full px-4 sm:px-6 py-4 sm:py-6">
        {/* Top Navbar */}
        <div className="flex items-center justify-between shrink-0 mb-2 sm:mb-4">
          <div className="text-gray-300 font-semibold text-lg flex items-center gap-2">
            
            ThinkAI
          </div>
          <div className="w-8 h-8 bg-neutral-800 rounded-full flex items-center justify-center text-gray-300 font-medium">
            M
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center overflow-y-auto min-h-0">
          <Header userName={name} />
          <PromptButtons setQuery={setQuery} />
          <ChatBox query={query} setQuery={setQuery} messages={messages} handleSend={handleSend} />

          <div className="mt-2 sm:mt-3 text-right text-xs text-gray-500 font-inter">
            Use{" "}
            <kbd className="px-1 py-0.5 bg-neutral-800 rounded text-gray-400">
              shift + return
            </kbd>{" "}
            for new line
          </div>
        </div>
      </div>
    </main>
  );
};

export default Page;
