"use client";

import React, { useState, FormEvent, KeyboardEvent } from "react";
import ModelSelector from "./ModelSelector";
import { Message } from "./types";

interface ChatBoxProps {
  query: string;
  setQuery: React.Dispatch<React.SetStateAction<string>>;
  messages: Message[];
  handleSend: (e: FormEvent<HTMLFormElement>) => void;
  isLoading?: boolean;
  checkPrompt: boolean; // controlled toggle state from parent
  setCheckPrompt: React.Dispatch<React.SetStateAction<boolean>>; // setter from parent
}

const ChatBox: React.FC<ChatBoxProps> = ({
  query,
  setQuery,
  messages,
  handleSend,
  isLoading = false,
  checkPrompt,
  setCheckPrompt,
}) => {
  const [selectedModel, setSelectedModel] = useState<string>(
    "ThinkAI 3.5 Smart"
  );

  // Called when user wants to submit (either form submit or Enter key)
  const submitViaHandler = () => {
    // Create a minimal fake FormEvent to satisfy the signature.
    // handleSend should call preventDefault on the received event when needed.
    const fakeEvent = {
      preventDefault: () => {},
    } as unknown as FormEvent<HTMLFormElement>;

    // Don't submit if loading or empty
    if (isLoading) return;
    if (!query.trim()) return;

    handleSend(fakeEvent);
  };

  const onKeyDownHandler = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // Enter without Shift = submit
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitViaHandler();
    }
    // Otherwise allow default (including Shift+Enter for newline)
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-xl p-3 sm:p-4 md:p-5 w-full">
      <div className="flex items-center justify-between mb-2">
        <div className="text-gray-400 text-xs font-inter">
          {checkPrompt ? "Check: ON" : "Check: OFF"}
        </div>

        <button
          onClick={() => setCheckPrompt((prev) => !prev)}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-neutral-900 ${
            checkPrompt
              ? "bg-green-600 focus:ring-green-500"
              : "bg-red-600 focus:ring-red-500"
          }`}
          role="switch"
          aria-checked={checkPrompt}
          aria-label={checkPrompt ? "Disable output validation" : "Enable output validation"}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              checkPrompt ? "translate-x-6" : "translate-x-1"
            }`}
          />
        </button>
      </div>

      <div className="min-h-[60px] mb-2">
        {messages.length === 0 ? (
          <div className="text-gray-500 text-xs sm:text-sm font-inter py-1">
            How can ThinkAI help you today?
          </div>
        ) : (
          <div className="space-y-1.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}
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

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-neutral-800 text-gray-300 px-2.5 sm:px-3 py-1.5 rounded-lg font-inter text-xs sm:text-sm">
                  <div className="flex items-center gap-1">
                    <span className="animate-pulse">Thinking</span>
                    <span className="animate-bounce">.</span>
                    <span className="animate-bounce delay-75">.</span>
                    <span className="animate-bounce delay-150">.</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Form: keep onSubmit for Send button click or programmatic submit */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          submitViaHandler();
        }}
        className="flex items-end gap-2 flex-wrap sm:flex-nowrap"
        aria-label="Chat input form"
      >
        <textarea
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="How can ThinkAI help you today?"
          disabled={isLoading}
          onKeyDown={onKeyDownHandler}
          className="flex-1 min-h-[36px] sm:min-h-[40px] max-h-24 sm:max-h-32 resize-none bg-neutral-950 border border-neutral-800 text-gray-200 p-2 sm:p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400/30 font-inter text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          rows={1}
          aria-label="Chat input"
        />

        <div className="flex flex-col items-end gap-1 w-full sm:w-auto">
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <div className="text-xs text-gray-400 font-inter hidden sm:block">
              {selectedModel}
            </div>

            <ModelSelector
              selectedModel={selectedModel}
              setSelectedModel={setSelectedModel}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="px-3 py-1.5 sm:py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50 transition text-xs sm:text-sm font-inter w-full sm:w-auto"
            aria-disabled={isLoading}
          >
            {isLoading ? "Sending..." : "Send"}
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
