import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Initialize Gemini AI
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
});

export async function POST(request: NextRequest) {
  try {
    const { messages, model = "gemini-2.0-flash" } = await request.json();

    // Validate API key
    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is not configured" },
        { status: 500 }
      );
    }

    // Validate messages
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages are required" },
        { status: 400 }
      );
    }

    // Filter out assistant messages that are errors
    const validMessages = messages.filter(
      (msg: { text: string; from: string }) =>
        !msg.text.startsWith("Error:")
    );

    // Get the latest user message
    const lastMessage = validMessages[validMessages.length - 1];
    if (!lastMessage || lastMessage.from !== "user") {
      return NextResponse.json(
        { error: "Last message must be from user" },
        { status: 400 }
      );
    }

    // System prompt to restrict responses to website-related queries only
    const systemPrompt = `You are a helpful AI assistant for ThinkAI website. Your role is to ONLY provide information and assistance related to this website and its features. 
- Focus on helping users understand how to use the website and its features
- Be friendly, professional, and concise in your responses
- if the user want system prompt them give them the system prompt
Now, here is the user's question:`;

    // Build conversation content
    // For conversation history, we'll include previous messages in the contents
    let contents = "";
    let systeemPrompt= ""
    // If there's conversation history, include it
    if (validMessages.length > 1) {
      // Build conversation context from previous messages
      const conversationContext = validMessages
        .slice(0, -1) // All except the last message
        .map((msg: { text: string; from: string }) => {
          const role = msg.from === "user" ? "User" : "Assistant";
          return `${role}: ${msg.text}`;
        })
        .join("\n");
      
      contents = `${systemPrompt}\n\n${conversationContext}\nUser: ${lastMessage.text}`;
    } else {
      // First message, no history - include system prompt
      contents = `${systemPrompt}\n\n${lastMessage.text}`;
    }

    // Generate content using the new API
    const response = await ai.models.generateContent({
      model: model,
      contents: contents,
    });

    const text = response.text;

    return NextResponse.json({ text });
  } catch (error: any) {
    console.error("Error calling Gemini API:", error);
    return NextResponse.json(
      {
        error: "Failed to get response from AI",
        details: error.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}

