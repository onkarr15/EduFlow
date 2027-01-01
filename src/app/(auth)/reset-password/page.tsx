"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, KeyRound, Loader2 } from "lucide-react";
import { updatePassword } from "@/actions/auth";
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

export default function ResetPasswordPage() {
  const [state, formAction, pending] = React.useActionState(
    updatePassword,
    null
  );

  return (
    <FadeIn>
      <Card className="p-2 sm:p-3 shadow-sm">
        <CardHeader className="space-y-2">
          <Badge variant="default" className="w-fit gap-1">
            <KeyRound className="h-3 w-3" />
            New Password
          </Badge>
          <CardTitle className="text-2xl">Reset your password</CardTitle>
          <CardDescription>
            Choose a strong new password for your EduFlow account.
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
              <Label htmlFor="reset-password">New password</Label>
              <Input
                id="reset-password"
                name="password"
                type="password"
                placeholder="Minimum 8 characters"
                autoComplete="new-password"
                required
              />
              {state?.fieldErrors?.password ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.password[0]}
                </p>
              ) : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="reset-confirm">Confirm new password</Label>
              <Input
                id="reset-confirm"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter your new password"
                autoComplete="new-password"
                required
              />
              {state?.fieldErrors?.confirmPassword ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.confirmPassword[0]}
                </p>
              ) : null}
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
                  Updating password...
                </>
              ) : (
                "Update password"
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center pt-2">
          <Button variant="link" size="sm" asChild>
            <Link href="/dashboard">
              Continue to Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardFooter>
      </Card>
    </FadeIn>
  );
}
