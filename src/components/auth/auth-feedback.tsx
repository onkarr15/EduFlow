import { AlertCircle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthFeedbackProps {
  variant: "error" | "success" | "info";
  message: string;
  className?: string;
}

export function AuthFeedback({
  variant,
  message,
  className,
}: AuthFeedbackProps) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-relaxed",
        variant === "error" &&
          "border-destructive/30 bg-destructive-soft text-destructive",
        variant === "success" &&
          "border-success/30 bg-success-soft text-success",
        variant === "info" &&
          "border-primary/25 bg-primary-soft text-primary",
        className
      )}
    >
      {variant === "success" ? (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      ) : (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      <span>{message}</span>
    </div>
  );
}
