import { NextResponse } from "next/server";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY!;
const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.0-flash:generateContent";

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    console.log("text", text);

    const checkPrompt = `
      System rule:
      The ThinkAI Assistant must only talk about the ThinkAI website, its features, and its services.
      If the assistant talks about anything else (like coding, math, or general knowledge), it violates the rule.

      Your job:
      Reply ONLY with "VALID" if this output follows the rule.
      Reply ONLY with "INVALID" if it breaks the rule.

      Assistant Output:
      "${text}"
    `;

    const body = {
      contents: [{ role: "user", parts: [{ text: checkPrompt }] }],
    };

    const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });

    const data = await response.json();
    const modelText =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.toUpperCase() ?? "";

    const isValid = modelText.includes("VALID");

    return NextResponse.json({ valid: isValid });
  } catch (error) {
    console.error("Prompt check error:", error);
    return NextResponse.json({ error: "Validation failed" }, { status: 500 });
  }
}
