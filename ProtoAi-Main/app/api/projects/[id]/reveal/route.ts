import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { randomBytes, createHash } from "crypto";

export async function POST(request: NextRequest, context: { params: unknown }) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  // In some Next runtimes `params` may be a Promise — unwrap it safely.
  const paramsObj = await (context.params as Promise<{ id?: string }>);
  const projectId: string | undefined = paramsObj?.id;
  if (!projectId) return NextResponse.json({ error: 'Missing project id' }, { status: 400 });

    // Find project and verify ownership
    const project = await prisma.project.findUnique({ where: { id: projectId }, include: { user: true } });
    if (!project) return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    if (project.user.clerkId !== userId) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    // Deactivate existing keys
    await prisma.apiKey.updateMany({ where: { projectId }, data: { isActive: false } });

    // Generate new raw key and store hashed
    const rawApiKey = `proto_${randomBytes(32).toString('hex')}`;
    const hashedApiKey = createHash('sha256').update(rawApiKey).digest('hex');

    await prisma.apiKey.create({ data: { projectId, key: hashedApiKey } });

    return NextResponse.json({ apiKey: rawApiKey });
  } catch (err) {
    console.error('Reveal key error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
