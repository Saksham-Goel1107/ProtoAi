import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { currentUser } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import Link from "next/link";
import { notFound } from "next/navigation";

interface ProjectLogsPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectLogsPage({ params }: ProjectLogsPageProps) {
  const { id } = await params;
  const user = await currentUser();

  if (!user) {
    return <div>Please sign in to view this page.</div>;
  }

  // Get project with validation logs
  const project = await prisma.project.findFirst({
    where: {
      id,
      user: { clerkId: user.id }
    },
    include: {
      validations: {
        orderBy: { createdAt: 'desc' },
        take: 50 // Limit to last 50 validations
      }
    }
  });

  if (!project) {
    notFound();
  }

  const getStatusIcon = (isValid: boolean, errorMessage?: string | null) => {
    if (errorMessage) return <XCircle className="h-4 w-4 text-red-500" />;
    if (isValid) return <CheckCircle className="h-4 w-4 text-green-500" />;
    return <AlertCircle className="h-4 w-4 text-yellow-500" />;
  };

  const getStatusBadge = (isValid: boolean, errorMessage?: string | null) => {
    if (errorMessage) return <Badge variant="destructive">Error</Badge>;
    if (isValid) return <Badge variant="default" className="bg-green-100 text-green-800">Valid</Badge>;
    return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Invalid</Badge>;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href={`/projects/${id}`}>
          <Button variant="outline" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Settings
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{project.name} - Validation Logs</h1>
          <p className="text-muted-foreground">View your AI validation history and results</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Validations</CardTitle>
          <CardDescription>
            Last {project.validations.length} validation requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          {project.validations.length === 0 ? (
            <div className="text-center py-8">
              <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-2">No validations yet</h3>
              <p className="text-muted-foreground">
                Start validating AI responses to see your logs here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {project.validations.map((validation) => (
                <div key={validation.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(validation.isValid, validation.errorMessage)}
                      <span className="font-medium">Validation #{validation.id.slice(-8)}</span>
                      {getStatusBadge(validation.isValid, validation.errorMessage)}
                    </div>
                    <span className="text-sm text-muted-foreground">
                      {new Date(validation.createdAt).toLocaleString()}
                    </span>
                  </div>

                  <div className="mb-3">
                    <h4 className="text-sm font-medium mb-1">AI Response Input</h4>
                    <div className="bg-muted p-3 rounded text-sm max-h-32 overflow-y-auto">
                      {validation.input.length > 200
                        ? `${validation.input.slice(0, 200)}...`
                        : validation.input
                      }
                    </div>
                  </div>

                  {validation.confidence && (
                    <div className="mb-3">
                      <h4 className="text-sm font-medium mb-1">Confidence Score</h4>
                      <div className="text-sm">
                        {(validation.confidence * 100).toFixed(1)}%
                      </div>
                    </div>
                  )}

                  {validation.errorMessage && (
                    <div className="mb-3">
                      <h4 className="text-sm font-medium mb-1 text-destructive">Error</h4>
                      <div className="bg-destructive/10 p-3 rounded text-sm text-destructive">
                        {validation.errorMessage}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Credits used: {validation.cost}</span>
                    <span>Valid: {validation.isValid ? 'Yes' : 'No'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {project.validations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Summary Statistics</CardTitle>
            <CardDescription>
              Overview of your validation performance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{project.validations.length}</div>
                <p className="text-sm text-muted-foreground">Total Validations</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {project.validations.filter(v => v.isValid && !v.errorMessage).length}
                </div>
                <p className="text-sm text-muted-foreground">Valid</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {project.validations.filter(v => v.errorMessage).length}
                </div>
                <p className="text-sm text-muted-foreground">Errors</p>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {project.validations.reduce((sum, v) => sum + v.cost, 0).toFixed(1)}
                </div>
                <p className="text-sm text-muted-foreground">Credits Used</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}