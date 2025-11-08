"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Copy, Eye, Settings } from "lucide-react";
import { useState } from "react";

type ProjectCardProps = {
  id: string;
  name: string;
  description?: string | null;
  apiKeyPreview?: string | null;
  validationsCount?: number;
};

export default function ProjectCard({ id, name, description, apiKeyPreview, validationsCount }: ProjectCardProps) {
  const [copied, setCopied] = useState(false);
  const router = useRouter();

  const handleCopy = async () => {
    try {
      let toCopy = apiKeyPreview || '';

      // If preview is missing or looks masked (ends with ...), request a new key from server (rotate/reveal)
      const needsReveal = !toCopy || toCopy.endsWith('...');

      if (needsReveal) {
        const res = await fetch(`/api/projects/${id}/reveal`, { method: 'POST' });
        if (!res.ok) throw new Error('Failed to reveal key');
        const data = await res.json();
        toCopy = data.apiKey;
      }

      if (!toCopy) return;

      await navigator.clipboard.writeText(toCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Copy failed', e);
      // optionally show a friendly UI notification here
    }
  };

  return (
    <div className="border rounded-lg p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">{name}</h3>
          <p className="text-sm text-muted-foreground">{description || 'No description'}</p>
        </div>
        <div className="text-right">
          <div className="text-xs text-muted-foreground">{validationsCount ?? 0} validations</div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center gap-2">
          <code className="flex-1 text-sm bg-muted px-2 py-1 rounded font-mono">{apiKeyPreview ?? '—'}</code>
          <Button size="sm" variant="outline" onClick={handleCopy}>
            {copied ? 'Copied' : <Copy className="h-3 w-3" />}
          </Button>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <Button size="sm" variant="outline" onClick={() => router.push(`/projects/${id}/settings`)}>
          <Settings className="h-3 w-3 mr-1" />
          Settings
        </Button>
        <Button size="sm" variant="outline" onClick={() => router.push(`/projects/${id}/logs`)}>
          <Eye className="h-3 w-3 mr-1" />
          View Logs
        </Button>
      </div>
    </div>
  );
}
