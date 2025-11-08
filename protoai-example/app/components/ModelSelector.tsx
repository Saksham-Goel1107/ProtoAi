import React from "react";

interface ModelSelectorProps {
  selectedModel: string;
  setSelectedModel: React.Dispatch<React.SetStateAction<string>>;
}

const ModelSelector: React.FC<ModelSelectorProps> = ({
  selectedModel,
  setSelectedModel,
}) => (
  <select
    value={selectedModel}
    onChange={(e) => setSelectedModel(e.target.value)}
    className="bg-neutral-800 border border-neutral-700 rounded text-xs text-gray-400 font-inter px-2 py-1 cursor-pointer focus:outline-none focus:ring-1 focus:ring-green-400/30"
  >
    <option value="ThinkAI 3.5 Smart">ThinkAI 3.5 Smart</option>
    <option value="ChatGPT 4.0">ChatGPT 4.0</option>
    <option value="Gemini 1.5 Pro">Gemini 1.5 Pro</option>
    <option value="Claude 3 Opus">Claude 3 Opus</option>
    <option value="Mistral Large">Mistral Large</option>
  </select>
);

export default ModelSelector;
