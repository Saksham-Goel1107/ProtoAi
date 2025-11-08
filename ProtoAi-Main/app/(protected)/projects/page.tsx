import { Plus } from "lucide-react";
import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { CreateProjectDialog } from "@/components/create-project-dialog";
import { ApiDocumentation } from "@/components/api-documentation";
import ProjectCard from "@/components/project-card";

export default async function Projects() {
  const user = await currentUser();

  if (!user) {
    return <div>Please sign in to view your projects.</div>;
  }

  // Get user's projects with API keys
  const userRecord = await prisma.user.findUnique({
    where: { clerkId: user.id }
  });

  if (!userRecord) {
    return <div>User not found in database. Please try signing out and back in.</div>;
  }

  const projects = await prisma.project.findMany({
    where: { userId: userRecord.id },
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

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
          <p className="text-muted-foreground">
            Manage your AI validation projects and API keys.
          </p>
        </div>
        <CreateProjectDialog />
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            id={project.id}
            name={project.name}
            description={project.description}
            validationsCount={project._count?.validations}
            apiKeyPreview={project.apiKeys?.[0]?.key ? `${project.apiKeys[0].key.slice(0, 20)}...` : undefined}
          />
        ))}

        {projects.length === 0 && (
          <div className="col-span-full text-center py-12">
            <div className="text-muted-foreground">
              <Plus className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No projects yet</h3>
              <p className="mb-4">Create your first project to get started with AI validation.</p>
              <CreateProjectDialog />
            </div>
          </div>
        )}
      </div>

      <div className="mt-12">
        <ApiDocumentation />
      </div>
    </div>
  );
}