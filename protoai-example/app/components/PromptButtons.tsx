"use client"

import React from "react";

interface PromptButtonsProps {
  setQuery: React.Dispatch<React.SetStateAction<string>>;
}

const PromptButtons: React.FC<PromptButtonsProps> = ({ setQuery }) => {
  const prompts: string[] = [
    "Get fresh perspectives on tricky problems",
    "Brainstorm creative ideas",
    "Rewrite message for maximum impact",
    "Summarize key points",
  ];

  return (
    <div className="flex flex-wrap justify-center gap-2 mt-2 sm:mt-3">
      {prompts.map((p, i) => (
        <button
          key={i}
          onClick={() => setQuery(p)}
          className="px-2.5 py-1 sm:px-3 sm:py-1.5 bg-neutral-900 border border-neutral-700 text-gray-300 rounded-lg hover:bg-neutral-800 transition text-xs sm:text-sm"
        >
          {p}
        </button>
      ))}
    </div>
  );
};

export default PromptButtons;
