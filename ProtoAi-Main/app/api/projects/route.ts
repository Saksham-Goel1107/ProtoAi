import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { randomBytes, createHash } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { name, description, systemPrompt } = await request.json();

    if (!name || !systemPrompt) {
      return NextResponse.json(
        { error: "Name and system prompt are required" },
        { status: 400 }
      );
    }

    // Ensure user exists in database (create if not exists)
    const user = await prisma.user.upsert({
      where: { clerkId: userId },
      update: {},
      create: {
        clerkId: userId,
        email: `user_${userId}@temp.local`, // Temporary email, should be updated by sync
        firstName: "User",
        lastName: userId.slice(0, 8),
      },
    });

    // Check if user has enough credits (minimum 10 credits to create project)
    if (user.credits < 10) {
      return NextResponse.json(
        { error: "Insufficient credits. Minimum 10 credits required to create a project." },
        { status: 400 }
      );
    }

    // Generate API key
  const rawApiKey = `proto_${randomBytes(32).toString('hex')}`;
  const hashedApiKey = createHash('sha256').update(rawApiKey).digest('hex');

    // Create project with API key
    const project = await prisma.project.create({
      data: {
        name,
        description,
        systemPrompt,
        userId: user.id, // Use the Prisma User ID, not Clerk ID
        apiKeys: {
          create: {
            key: hashedApiKey
          }
        }
      },
      include: {
        apiKeys: true
      }
    });

    return NextResponse.json({
      project: {
        id: project.id,
        name: project.name,
        description: project.description,
        apiKey: rawApiKey
      }
    });

  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the Prisma user ID
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
      select: { id: true }
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const projects = await prisma.project.findMany({
      where: { userId: user.id },
      include: {
        apiKeys: {
          where: { isActive: true },
          take: 1
        },
        _count: {
          select: { validations: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ projects });

  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}