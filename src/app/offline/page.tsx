import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-6">
      <Card className="w-full max-w-md p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-warning-soft text-warning">
          <WifiOff className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-bold text-foreground">
          You&apos;re offline
        </h1>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          EduFlow needs an internet connection to sync your latest tasks, focus
          sessions, and notes. Reconnect and try again.
        </p>
        <div className="mt-6 flex justify-center">
          <Button asChild>
            <Link href="/dashboard">Retry Connection</Link>
          </Button>
        </div>
      </Card>
    </div>
  );
}
