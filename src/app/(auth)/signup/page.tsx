"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Loader2, UserPlus } from "lucide-react";
import { signUpWithEmail } from "@/actions/auth";
import { AuthFeedback } from "@/components/auth/auth-feedback";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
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
import { Separator } from "@/components/ui/separator";

export default function SignupPage() {
  const [state, formAction, pending] = React.useActionState(
    signUpWithEmail,
    null
  );

  return (
    <FadeIn>
      <Card className="p-2 sm:p-3 shadow-sm">
        <CardHeader className="space-y-2">
          <Badge variant="default" className="w-fit gap-1">
            <UserPlus className="h-3 w-3" />
            EduFlow Auth
          </Badge>
          <CardTitle className="text-2xl">Create your account</CardTitle>
          <CardDescription>
            Start organizing coursework, focus sessions, and goals with EduFlow.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {state?.error ? (
            <AuthFeedback variant="error" message={state.error} />
          ) : null}

          {state?.success && state.message ? (
            <AuthFeedback variant="success" message={state.message} />
          ) : null}

          <GoogleAuthButton
            label="Sign up with Google"
            nextPath="/dashboard"
            disabled={pending}
          />

          <div className="relative flex items-center py-1">
            <Separator className="flex-1" />
            <span className="px-3 text-[11px] uppercase tracking-wider text-muted-foreground">
              or email
            </span>
            <Separator className="flex-1" />
          </div>

          <form action={formAction} className="space-y-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="signup-name">Full name</Label>
                <Input
                  id="signup-name"
                  name="fullName"
                  type="text"
                  placeholder="Alex Rivera"
                  autoComplete="name"
                  required
                />
                {state?.fieldErrors?.fullName ? (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.fullName[0]}
                  </p>
                ) : null}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="signup-username">Username (optional)</Label>
                <Input
                  id="signup-username"
                  name="username"
                  type="text"
                  placeholder="alex_studies"
                  autoComplete="username"
                />
                {state?.fieldErrors?.username ? (
                  <p className="text-xs text-destructive">
                    {state.fieldErrors.username[0]}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-email">Email address</Label>
              <Input
                id="signup-email"
                name="email"
                type="email"
                placeholder="you@university.edu"
                autoComplete="email"
                required
              />
              {state?.fieldErrors?.email ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.email[0]}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signup-password">Password</Label>
              <Input
                id="signup-password"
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

            <div className="space-y-1.5">
              <Label htmlFor="signup-confirm">Confirm password</Label>
              <Input
                id="signup-confirm"
                name="confirmPassword"
                type="password"
                placeholder="Re-enter your password"
                autoComplete="new-password"
                required
              />
              {state?.fieldErrors?.confirmPassword ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.confirmPassword[0]}
                </p>
              ) : null}
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="flex items-start gap-2.5">
                <input
                  id="signup-terms"
                  name="termsAccepted"
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border border-input accent-primary cursor-pointer"
                />
                <Label
                  htmlFor="signup-terms"
                  className="text-xs font-normal leading-relaxed text-muted-foreground cursor-pointer"
                >
                  I have read and agree to the{" "}
                  <Link
                    href="/terms-and-conditions"
                    target="_blank"
                    className="font-semibold text-primary hover:underline"
                  >
                    Terms &amp; Conditions
                  </Link>{" "}
                  (Version 1.0).
                </Label>
              </div>

              <div className="flex items-start gap-2.5">
                <input
                  id="signup-privacy"
                  name="privacyAccepted"
                  type="checkbox"
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 rounded border border-input accent-primary cursor-pointer"
                />
                <Label
                  htmlFor="signup-privacy"
                  className="text-xs font-normal leading-relaxed text-muted-foreground cursor-pointer"
                >
                  I have read and acknowledge the{" "}
                  <Link
                    href="/privacy-policy"
                    target="_blank"
                    className="font-semibold text-primary hover:underline"
                  >
                    Privacy Policy
                  </Link>{" "}
                  (Version 1.0) for creating and operating my EduFlow account.
                </Label>
              </div>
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
                  Creating account...
                </>
              ) : (
                <>
                  Create account
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex-col gap-3 pt-2">
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary hover:underline"
            >
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </FadeIn>
  );
}
