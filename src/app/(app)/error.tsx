"use client";

import * as React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("EduFlow workspace error:", error);
  }, [error]);

  return (
    <Card className="mx-auto my-12 max-w-md p-8 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-destructive-soft text-destructive">
        <AlertCircle className="h-6 w-6" />
      </div>
      <h2 className="font-display text-lg font-semibold text-foreground">
        Unable to load this section
      </h2>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
        Something went wrong inside the workspace. Please try again.
      </p>
      <div className="mt-5 flex justify-center">
        <Button onClick={reset} size="sm">
          <RotateCcw className="h-4 w-4" />
          Retry section
        </Button>
      </div>
    </Card>
  );
}
