"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, Loader2, Lock } from "lucide-react";
import { signInWithEmail } from "@/actions/auth";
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

function LoginFormContent() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const callbackError = searchParams.get("error");
  const setupRequired = searchParams.get("setup") === "required";

  const [state, formAction, pending] = React.useActionState(
    signInWithEmail,
    null
  );

  return (
    <FadeIn>
      <Card className="p-2 sm:p-3 shadow-sm">
        <CardHeader className="space-y-2">
          <Badge variant="default" className="w-fit gap-1">
            <Lock className="h-3 w-3" />
            EduFlow Auth
          </Badge>
          <CardTitle className="text-2xl">Welcome back</CardTitle>
          <CardDescription>
            Sign in to your EduFlow account to continue your study flow.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {setupRequired ? (
            <AuthFeedback
              variant="info"
              message="Protected routes require Supabase credentials. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local (see supabase/SETUP.md)."
            />
          ) : null}

          {callbackError ? (
            <AuthFeedback
              variant="error"
              message="We could not verify your sign-in link. Please try signing in again."
            />
          ) : null}

          {state?.error ? (
            <AuthFeedback variant="error" message={state.error} />
          ) : null}

          <GoogleAuthButton nextPath={nextPath} disabled={pending} />

          <div className="relative flex items-center py-1">
            <Separator className="flex-1" />
            <span className="px-3 text-[11px] uppercase tracking-wider text-muted-foreground">
              or email
            </span>
            <Separator className="flex-1" />
          </div>

          <form action={formAction} className="space-y-4">
            <input type="hidden" name="next" value={nextPath} />

            <div className="space-y-2">
              <Label htmlFor="login-email">Email address</Label>
              <Input
                id="login-email"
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

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Password</Label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                id="login-password"
                name="password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              {state?.fieldErrors?.password ? (
                <p className="text-xs text-destructive">
                  {state.fieldErrors.password[0]}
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
                  Signing in...
                </>
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="flex-col gap-3 pt-2">
          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              href="/signup"
              className="font-semibold text-primary hover:underline"
            >
              Create one
            </Link>
          </p>
          <p className="text-center text-xs text-muted-foreground">
            Read our{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-primary hover:underline"
            >
              Privacy Policy
            </Link>{" "}
            and{" "}
            <Link
              href="/terms-and-conditions"
              className="font-medium text-primary hover:underline"
            >
              Terms &amp; Conditions
            </Link>
          </p>
        </CardFooter>
      </Card>
    </FadeIn>
  );
}

export default function LoginPage() {
  return (
    <React.Suspense
      fallback={
        <Card className="p-8 text-center text-sm text-muted-foreground">
          Loading sign-in form...
        </Card>
      }
    >
      <LoginFormContent />
    </React.Suspense>
  );
}
