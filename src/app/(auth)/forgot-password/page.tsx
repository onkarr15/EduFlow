"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Mail } from "lucide-react";
import { requestPasswordReset } from "@/actions/auth";
import { AuthFeedback } from "@/components/auth/auth-feedback";
import { FadeIn } from "@/components/shared/motion-primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = React.useActionState(
    requestPasswordReset,
    null
  );

  return (
    <FadeIn>
      <Card className="p-2 sm:p-3 shadow-sm">
        <CardHeader className="space-y-2">
          <Badge variant="muted" className="w-fit gap-1">
            <Mail className="h-3 w-3" />
            Password Recovery
          </Badge>
          <CardTitle className="text-2xl">Forgot your password?</CardTitle>
          <CardDescription>
            Enter your email address and we&apos;ll send you a secure link to
            reset your password.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {state?.error ? (
            <AuthFeedback variant="error" message={state.error} />
          ) : null}

          {state?.success && state.message ? (
            <AuthFeedback variant="success" message={state.message} />
          ) : null}

          <form action={formAction} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="forgot-email">Email address</Label>
              <Input
                id="forgot-email"
                name="email"
                type="email"
                placeholder="you@university.edu"
                autoComplete="email"
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={pending}
            >
              {pending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Sending reset link...
                </>
              ) : (
                "Send reset link"
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center pt-2">
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign in
          </Link>
        </CardFooter>
      </Card>
    </FadeIn>
  );
}
