import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Save, Key, RefreshCw, Trash2 } from "lucide-react";
import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { notFound } from "next/navigation";

interface ProjectSettingsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectSettingsPage({ params }: ProjectSettingsPageProps) {
  const { id } = await params;
  const user = await currentUser();

  if (!user) {
    return <div>Please sign in to view this page.</div>;
  }

  // Get project with API keys
  const project = await prisma.project.findFirst({
    where: {
      id,
      user: { clerkId: user.id }
    },
    include: {
      apiKeys: {
        where: { isActive: true }
      },
      _count: {
        select: { validations: true }
      }
    }
  });

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/projects">
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Projects
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{project.name}</h1>
          <p className="text-muted-foreground">Manage your project settings and API keys</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Project Information</CardTitle>
            <CardDescription>
              Update your project details and system prompt
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Project Name</Label>
              <Input id="name" defaultValue={project.name} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                defaultValue={project.description || ""}
                placeholder="Brief description of your project..."
                className="min-h-20"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="systemPrompt">System Prompt</Label>
              <Textarea
                id="systemPrompt"
                defaultValue={project.systemPrompt}
                placeholder="You are a helpful AI assistant that..."
                className="min-h-[120px]"
              />
            </div>
            <Button>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>API Keys</CardTitle>
            <CardDescription>
              Manage your project&apos;s API keys for authentication
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {project.apiKeys.map((apiKey) => (
              <div key={apiKey.id} className="flex items-center justify-between p-3 border rounded">
                <div className="flex items-center gap-2">
                  <Key className="h-4 w-4 text-muted-foreground" />
                  <code className="text-sm">
                    proto_****{apiKey.key.slice(-8)}
                  </code>
                  <Badge variant="secondary">Active</Badge>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <RefreshCw className="h-3 w-3" />
                  </Button>
                  <Button size="sm" variant="outline">
                    Copy
                  </Button>
                </div>
              </div>
            ))}

            <Button variant="outline" className="w-full">
              <Key className="h-4 w-4 mr-2" />
              Generate New API Key
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Project Statistics</CardTitle>
          <CardDescription>
            Usage statistics and performance metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center">
              <div className="text-2xl font-bold">{project._count.validations}</div>
              <p className="text-sm text-muted-foreground">Total Validations</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {project._count.validations > 0 ? '94.2%' : 'N/A'}
              </div>
              <p className="text-sm text-muted-foreground">Success Rate</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">
                {project._count.validations > 0 ? (project._count.validations * 0.1).toFixed(1) : '0.0'}
              </div>
              <p className="text-sm text-muted-foreground">Credits Used</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>
            Irreversible actions that will permanently affect your project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Delete Project</h4>
              <p className="text-sm text-muted-foreground">
                Permanently delete this project and all associated data
              </p>
            </div>
            <Button variant="destructive">
              <Trash2 className="h-4 w-4 mr-2" />
              Delete Project
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}