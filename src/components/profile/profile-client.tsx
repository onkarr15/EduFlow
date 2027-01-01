"use client";

import * as React from "react";
import Link from "next/link";
import { KeyRound, Loader2, ShieldCheck, Trash2, User } from "lucide-react";
import { toast } from "sonner";
import {
  changePasswordAction,
  deleteAccountAction,
  updateProfileAction,
} from "@/actions/account";
import { AuthFeedback } from "@/components/auth/auth-feedback";
import { FadeIn } from "@/components/shared/motion-primitives";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ProfileClientProps {
  profile: {
    email: string;
    fullName: string;
    username: string;
    timezone: string;
  };
}

export function ProfileClient({ profile }: ProfileClientProps) {
  const [profileState, profileAction, profilePending] = React.useActionState(
    updateProfileAction,
    null
  );
  const [pwState, pwAction, pwPending] = React.useActionState(
    changePasswordAction,
    null
  );

  React.useEffect(() => {
    if (profileState?.success && profileState.message) {
      toast.success(profileState.message);
    }
  }, [profileState]);

  React.useEffect(() => {
    if (pwState?.success && pwState.message) {
      toast.success(pwState.message);
    }
  }, [pwState]);

  return (
    <div className="space-y-6 max-w-3xl">
      <FadeIn>
        <PageHeader
          badge="Account"
          title="Profile & Security"
          description="Manage your personal details, timezone, password, and account stored in local PostgreSQL."
        />
      </FadeIn>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-4.5 w-4.5 text-primary" />
            Personal Information
          </CardTitle>
          <CardDescription>Signed in as {profile.email}</CardDescription>
        </CardHeader>
        <CardContent>
          {profileState?.error ? (
            <AuthFeedback
              variant="error"
              message={profileState.error}
              className="mb-4"
            />
          ) : null}

          <form action={profileAction} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="prof-name">Full name</Label>
                <Input
                  id="prof-name"
                  name="fullName"
                  defaultValue={profile.fullName}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="prof-username">Username</Label>
                <Input
                  id="prof-username"
                  name="username"
                  defaultValue={profile.username}
                  placeholder="your_username"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-tz">Time zone (IANA)</Label>
              <Input
                id="prof-tz"
                name="timezone"
                defaultValue={profile.timezone}
                placeholder="Asia/Kolkata or UTC"
              />
            </div>
            <Button type="submit" disabled={profilePending}>
              {profilePending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : null}
              Save Profile
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-4.5 w-4.5 text-secondary" />
            Change Password
          </CardTitle>
        </CardHeader>
        <CardContent>
          {pwState?.error ? (
            <AuthFeedback variant="error" message={pwState.error} className="mb-4" />
          ) : null}

          <form action={pwAction} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="pw-new">New password</Label>
                <Input
                  id="pw-new"
                  name="newPassword"
                  type="password"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="pw-confirm">Confirm new password</Label>
                <Input
                  id="pw-confirm"
                  name="confirmPassword"
                  type="password"
                  required
                />
              </div>
            </div>
            <Button type="submit" variant="secondary" disabled={pwPending}>
              {pwPending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Update Password
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">Danger Zone</CardTitle>
          <CardDescription>
            Permanently delete your account and all associated tasks, goals,
            sessions, notes, and resources from PostgreSQL.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ConfirmDialog
            title="Delete your EduFlow account?"
            description="This action cannot be undone. Every personal record linked to your account will be permanently deleted."
            confirmLabel="Delete Account"
            variant="destructive"
            onConfirm={() => void deleteAccountAction()}
            trigger={
              <Button variant="destructive" size="sm">
                <Trash2 className="h-4 w-4" />
                Delete Account
              </Button>
            }
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-4.5 w-4.5 text-primary" />
            Privacy &amp; Legal
          </CardTitle>
          <CardDescription>
            Review how EduFlow handles your account data and the terms governing
            your workspace.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-3">
          <Link
            href="/privacy-policy"
            className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            Read Privacy Policy (v1.0)
          </Link>
          <Link
            href="/terms-and-conditions"
            className="inline-flex h-9 items-center rounded-lg border border-border bg-background px-3.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary"
          >
            Read Terms &amp; Conditions (v1.0)
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
