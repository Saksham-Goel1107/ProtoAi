import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import bcrypt from "bcrypt";

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const VALIDATION_COST = 0.1; // Cost per validation in credits

// In-memory queue for background processing (in production, use Redis/Queue)
const validationQueue: Array<{ id: string; input: string; projectId: string; userId: string }> = [];

export async function POST(request: NextRequest) {
  try {
    // Get API key from header
    const apiKey = request.headers.get('x-api-key');

    if (!apiKey) {
      return NextResponse.json(
        { error: "API key required in x-api-key header" },
        { status: 401 }
      );
    }

    // Find project by API key (compare hashed keys)
    const apiKeys = await prisma.apiKey.findMany({
      where: {
        isActive: true
      },
      include: {
        project: {
          include: {
            user: true
          }
        }
      }
    });

    let apiKeyRecord = null;
    for (const keyRecord of apiKeys) {
      const isMatch = await bcrypt.compare(apiKey, keyRecord.key);
      if (isMatch) {
        apiKeyRecord = keyRecord;
        break;
      }
    }

    if (!apiKeyRecord) {
      return NextResponse.json(
        { error: "Invalid API key" },
        { status: 401 }
      );
    }

    const project = apiKeyRecord.project;
    const user = project.user;

    // Check if user has enough credits
    if (user.credits < VALIDATION_COST) {
      return NextResponse.json(
        { error: "Insufficient credits" },
        { status: 400 }
      );
    }

    const { response: aiResponse } = await request.json();

    if (!aiResponse) {
      return NextResponse.json(
        { error: "Response field is required" },
        { status: 400 }
      );
    }

    // Create validation log with pending status
    const validationLog = await prisma.validationLog.create({
      data: {
        projectId: project.id,
        input: aiResponse,
        isValid: false, // Default, will be updated
        confidence: 0, // Will be updated
        cost: VALIDATION_COST,
        errorMessage: "Processing..." // Will be updated
      }
    });

    // Deduct credits immediately
    await prisma.user.update({
      where: { id: user.id },
      data: {
        credits: {
          decrement: VALIDATION_COST
        }
      }
    });

    // Add to background processing queue
    validationQueue.push({
      id: validationLog.id,
      input: aiResponse,
      projectId: project.id,
      userId: user.id
    });

    // Start background processing (non-blocking)
    processValidationQueue();

    // Return immediately with validation ID
    return NextResponse.json({
      validationId: validationLog.id,
      status: "processing",
      message: "Validation queued for processing",
      creditsUsed: VALIDATION_COST,
      remainingCredits: user.credits - VALIDATION_COST
    });

  } catch (error) {
    console.error("Validation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

// Background validation processing
async function processValidationQueue() {
  if (validationQueue.length === 0) return;

  const item = validationQueue.shift();
  if (!item) return;

  try {
    // Get project for system prompt
    const project = await prisma.project.findUnique({
      where: { id: item.projectId }
    });

    if (!project) {
      await updateValidationResult(item.id, false, 0, "Project not found");
      return;
    }

    // Create validation prompt for Gemma
    const validationPrompt = `You are a validation AI. Your task is to check if the following AI response complies with the system prompt.

SYSTEM PROMPT:
${project.systemPrompt}

AI RESPONSE TO VALIDATE:
${item.input}

Respond with ONLY a JSON object in this exact format:
{"isValid": true/false, "confidence": 0.0-1.0, "reason": "brief explanation"}

Rules:
- isValid: true if the response follows the system prompt, false if it violates it
- confidence: how confident you are (0.0 to 1.0)
- reason: brief explanation of your decision

Do not include any other text or formatting.`;

    // Call OpenRouter API with Gemma
    const openRouterResponse = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        "X-Title": "ProtoAI Validator"
      },
      body: JSON.stringify({
        model: "google/gemma-3n-e2b-it:free",
        messages: [
          {
            role: "user",
            content: validationPrompt
          }
        ],
        temperature: 0.1,
        max_tokens: 200
      })
    });

    if (!openRouterResponse.ok) {
      const errorText = await openRouterResponse.text();
      console.error("OpenRouter API error:", errorText);
      await updateValidationResult(item.id, false, 0, "Validation service error");
      return;
    }

    const openRouterData = await openRouterResponse.json();
    const validationResponse = openRouterData.choices[0]?.message?.content;

    if (!validationResponse) {
      await updateValidationResult(item.id, false, 0, "Invalid validation response");
      return;
    }

    // Parse the JSON response
    let validationResult;
    try {
      validationResult = JSON.parse(validationResponse.trim());
    } catch {
      console.error("Failed to parse validation response:", validationResponse);
      validationResult = {
        isValid: false,
        confidence: 0.5,
        reason: "Failed to parse validation response"
      };
    }

    // Update validation result
    await updateValidationResult(
      item.id,
      validationResult.isValid,
      validationResult.confidence,
      validationResult.reason
    );

  } catch (error) {
    console.error("Background validation error:", error);
    await updateValidationResult(item.id, false, 0, "Processing error");
  }
}

async function updateValidationResult(
  validationId: string,
  isValid: boolean,
  confidence: number,
  reason: string
) {
  await prisma.validationLog.update({
    where: { id: validationId },
    data: {
      isValid,
      confidence,
      errorMessage: reason
    }
  });
}

// Process queue every 100ms (adjust based on load)
setInterval(processValidationQueue, 100);

// GET endpoint to check validation status
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const validationId = searchParams.get('id');

  if (!validationId) {
    return NextResponse.json(
      { error: "Validation ID required" },
      { status: 400 }
    );
  }

  const validation = await prisma.validationLog.findUnique({
    where: { id: validationId },
    select: {
      isValid: true,
      confidence: true,
      errorMessage: true,
      createdAt: true
    }
  });

  if (!validation) {
    return NextResponse.json(
      { error: "Validation not found" },
      { status: 404 }
    );
  }

  // Check if still processing (errorMessage is "Processing...")
  const isProcessing = validation.errorMessage === "Processing...";

  return NextResponse.json({
    status: isProcessing ? "processing" : "completed",
    result: isProcessing ? null : {
      isValid: validation.isValid,
      confidence: validation.confidence,
      reason: validation.errorMessage
    }
  });
}