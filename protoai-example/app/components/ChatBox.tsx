"use client";

import React, { useState, FormEvent } from "react";
import ModelSelector from "./ModelSelector";
import { Message } from "./types";

interface ChatBoxProps {
  query: string;
  setQuery: React.Dispatch<React.SetStateAction<string>>;
  messages: Message[];
  handleSend: (e: FormEvent<HTMLFormElement>) => void;
}

const ChatBox: React.FC<ChatBoxProps> = ({
  query,
  setQuery,
  messages,
  handleSend,
}) => {
  const [selectedModel, setSelectedModel] = useState<string>("ThinkAI 3.5 Smart");
  const [isToggled, setIsToggled] = useState<boolean>(false);

  return (
    <div className="mt-2 sm:mt-4 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-xl p-3 sm:p-4 md:p-5 mx-auto max-w-3xl w-full">
      <div className="flex items-center justify-between mb-2">
        <div className="text-gray-400 text-xs font-inter">
          {isToggled ? "Active" : "Inactive"}
        </div>
        <button
          onClick={() => setIsToggled(!isToggled)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-neutral-900 ${
            isToggled
              ? "bg-green-600 focus:ring-green-500"
              : "bg-red-600 focus:ring-red-500"
          }`}
          role="switch"
          aria-checked={isToggled}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              isToggled ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      <div className="min-h-[60px] max-h-[120px] sm:max-h-[150px] md:max-h-[180px] overflow-y-auto mb-2 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-neutral-800">
        {messages.length === 0 ? (
          <div className="text-gray-500 text-xs sm:text-sm font-inter py-1">
            How can ThinkAI help you today?
          </div>
        ) : (
          <div className="space-y-1.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${
                  m.from === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`${
                    m.from === "user"
                      ? "bg-green-500/10 text-green-200"
                      : "bg-neutral-800 text-gray-300"
                  } px-2.5 sm:px-3 py-1.5 rounded-lg max-w-[85%] sm:max-w-[80%] font-inter text-xs sm:text-sm break-words`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="flex items-end gap-2 flex-wrap sm:flex-nowrap">
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="How can ThinkAI help you today?"
          className="flex-1 min-h-[36px] sm:min-h-[40px] max-h-24 sm:max-h-32 resize-none bg-neutral-950 border border-neutral-800 text-gray-200 p-2 sm:p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400/30 font-inter text-sm"
          rows={1}
        />

        <div className="flex flex-col items-end gap-1 w-full sm:w-auto">
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <div className="text-xs text-gray-400 font-inter hidden sm:block">{selectedModel}</div>
            <ModelSelector
              selectedModel={selectedModel}
              setSelectedModel={setSelectedModel}
            />
          </div>

          <button
            type="submit"
            className="px-3 py-1.5 sm:py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition text-xs sm:text-sm font-inter w-full sm:w-auto"
          >
            Send
          </button>
        </div>
      </form>

      <div className="text-xs text-gray-500 mt-1.5 font-inter">
        ThinkAI can make mistakes. Please double-check responses.
      </div>
    </div>
  );
};

export default ChatBox;
