// Complete ThinkAI Dark Mode Clone - Next.js + React + Tailwind CSS (TypeScript Version)
// Save this as pages/index.tsx
// Ensure Tailwind and Google Fonts (Inter + Poppins) are configured properly

import React, { useState, FormEvent } from 'react';

interface Message {
  id: number;
  text: string;
  from: 'user' | 'assistant';
}

interface HeaderProps {
  userName: string;
}

const Header: React.FC<HeaderProps> = ({ userName }) => (
  <div className="flex flex-col items-center mt-8">
    <div className="rounded-full w-24 h-24 bg-gradient-to-br from-green-400 to-lime-300 flex items-center justify-center shadow-md">
      <div className="w-12 h-12 rounded-full bg-white/20" />
    </div>
    <h1 className="text-3xl md:text-4xl font-poppins font-semibold text-white mt-6 text-center">
      Good evening, {userName}
    </h1>
    <p className="text-2xl text-gray-300 text-center mt-2 font-inter">
      Can I help you with anything?
    </p>
    <p className="text-sm text-gray-500 mt-2 text-center font-inter">
      Choose a prompt below or write your own to start chatting with ThinkAI
    </p>
  </div>
);

interface PromptButtonsProps {
  setQuery: React.Dispatch<React.SetStateAction<string>>;
}

const PromptButtons: React.FC<PromptButtonsProps> = ({ setQuery }) => {
  const prompts: string[] = [
    'Get fresh perspectives on tricky problems',
    'Brainstorm creative ideas',
    'Rewrite message for maximum impact',
    'Summarize key points',
  ];

  return (
    <div className="flex flex-wrap justify-center gap-3 mt-6">
      {prompts.map((p, i) => (
        <button
          key={i}
          onClick={() => setQuery(p)}
          className="px-4 py-2 bg-neutral-900 border border-neutral-700 text-gray-300 rounded-lg hover:bg-neutral-800 transition text-sm"
        >
          {p}
        </button>
      ))}
    </div>
  );
};

interface ChatBoxProps {
  query: string;
  setQuery: React.Dispatch<React.SetStateAction<string>>;
  messages: Message[];
  handleSend: (e: FormEvent<HTMLFormElement>) => void;
}

const ChatBox: React.FC<ChatBoxProps> = ({ query, setQuery, messages, handleSend }) => (
  <div className="mt-10 bg-neutral-900 border border-neutral-800 rounded-2xl shadow-xl p-6 md:p-8 mx-auto max-w-3xl">
    <div className="min-h-[160px] max-h-96 overflow-auto mb-4">
      {messages.length === 0 ? (
        <div className="text-gray-500 text-sm font-inter">How can ThinkAI help you today?</div>
      ) : (
        messages.map((m) => (
          <div key={m.id} className={`my-2 flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`${m.from === 'user' ? 'bg-green-500/10 text-green-200' : 'bg-neutral-800 text-gray-300'} px-4 py-2 rounded-lg max-w-[80%] font-inter text-sm`}>{m.text}</div>
          </div>
        ))
      )}
    </div>

    <form onSubmit={handleSend} className="flex items-end gap-3">
      <textarea
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="How can ThinkAI help you today?"
        className="flex-1 min-h-[56px] max-h-40 resize-none bg-neutral-950 border border-neutral-800 text-gray-200 p-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400/30 font-inter"
      />

      <div className="flex flex-col items-end gap-2">
        <div className="flex items-center gap-3">
          <div className="text-xs text-gray-400 font-inter">ThinkAI 3.5 Smart</div>
          <div className="px-2 py-1 bg-neutral-800 border border-neutral-700 rounded text-xs text-gray-400 font-inter">Formal ▾</div>
        </div>
        <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition text-sm font-inter">Send</button>
      </div>
    </form>

    <div className="text-xs text-gray-500 mt-3 font-inter">
      ThinkAI can make mistakes. Please double-check responses.
    </div>
  </div>
);

const ThinkAIDark: React.FC = () => {
  const [name] = useState<string>('Milovan');
  const [query, setQuery] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);

  const handleSend = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!query.trim()) return;
    const newMsg: Message = { id: Date.now(), text: query.trim(), from: 'user' };
    setMessages((prev) => [...prev, newMsg]);
    setQuery('');

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + 1, text: 'This is a mock ThinkAI response.', from: 'assistant' },
      ]);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-white font-inter flex flex-col items-center px-6 py-10">
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=Poppins:wght@500;600&display=swap');
        .font-inter { font-family: 'Inter', sans-serif; }
        .font-poppins { font-family: 'Poppins', sans-serif; }
      `}</style>

      <div className="w-full max-w-5xl">
        <div className="flex items-center justify-between">
          <div className="text-gray-300 font-semibold text-lg flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-neutral-800 flex items-center justify-center text-xs">💡</div>
            ThinkAI
          </div>
          <div className="w-8 h-8 bg-neutral-800 rounded-full flex items-center justify-center text-gray-300 font-medium">
            M
          </div>
        </div>

        <Header userName={name} />
        <PromptButtons setQuery={setQuery} />
        <ChatBox query={query} setQuery={setQuery} messages={messages} handleSend={handleSend} />

        <div className="mt-3 text-right text-xs text-gray-500 font-inter">
          Use <kbd className="px-1 py-0.5 bg-neutral-800 rounded text-gray-400">shift + return</kbd> for new line
        </div>
      </div>
    </div>
  );
};

export default ThinkAIDark;