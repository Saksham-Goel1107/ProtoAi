"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { syncUser } from "./actions";
import { Loader2 } from "lucide-react";

export default function SyncUserPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const performSync = async () => {
      try {
        await syncUser();
        router.push("/dashboard");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Sync failed");
        setLoading(false);
      }
    };

    performSync();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto" />
          <h2 className="text-xl font-semibold">Syncing your data...</h2>
          <p className="text-muted-foreground">
            Please wait while we set up your account.
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="text-red-500 text-xl">⚠️</div>
          <h2 className="text-xl font-semibold">Sync Failed</h2>
          <p className="text-muted-foreground">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return null;
}