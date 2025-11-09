import { NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: Request) {
  try {
    const { messages, model, checkPrompt } = await req.json();

    // 1️⃣ Prepare model
    const aiModel = genAI.getGenerativeModel({
      model: model || "gemini-2.5-flash",
    });

    // 2️⃣ Format messages for Gemini
    const contents = messages.map((m: any) => ({
      role: m.from === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    }));

    // 3️⃣ Generate base response
    const result = await aiModel.generateContent({ contents });
    const aiText = result.response.text();
    let finalText = aiText || "No response from AI.";

    // 4️⃣ Check validation if enabled
    console.log(finalText);
    console.log("checkPrompt", checkPrompt);
    if (checkPrompt) {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
      const validationResponse = await fetch(`https://27c08047309a.ngrok-free.app`, {
        method: "POST",
        headers: { "Content-Type": "application/json",
          "x-api-key":"proto_4375bb2b0fb6a91c6c68ceabe7732adadb23e1da31d1b3cf1cfa947e1a59db84"
          },
        body: JSON.stringify({ finalText:finalText }),
      });

      const checkData = await validationResponse.json();
      console.log(checkData);

      if (!checkData.valid) {
        finalText =
          "I'm here to help you with questions about the ThinkAI website. How can I assist you with our website today?";
      }
    }

    // 5️⃣ Return final output
    return NextResponse.json({ text: finalText });
  } catch (err: any) {
    console.error("Chat API Error:", err);
    return NextResponse.json(
      { error: err.message || "Internal server error" },
      { status: 500 }
    );
  }
}
