"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  Flag,
  LogOut,
  Mail,
  Plus,
  Search,
  Shield,
  Target,
  Trophy,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  createGroupChallenge,
  createStudyGroup,
  leaveStudyGroup,
  removeFriend,
  respondToFriendInvitation,
  searchStudents,
  sendEmailInvitation,
  sendFriendRequest,
  shareGoalWithGroup,
  updatePrivacySettings,
} from "@/actions/study-circle";
import { FadeIn } from "@/components/shared/motion-primitives";
import { PageHeader } from "@/components/shared/page-header";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { cn } from "@/lib/utils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatMinutesToHours } from "@/lib/date";
import type {
  CirclePrivacySettings,
  StudentSearchResult,
  StudyCircleData,
  VisibilityLevel,
} from "@/types/study-circle";

interface CircleDropdownOption {
  value: string;
  label: string;
  dotColor?: string;
}

function CircleDropdown({
  id,
  value,
  onChange,
  options,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: CircleDropdownOption[];
}) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selected = options.find((o) => o.value === value) ?? options[0];

  React.useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative w-full">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-card px-3 text-left text-sm text-foreground shadow-xs transition-colors hover:border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
          open ? "border-primary ring-2 ring-ring/40" : "border-input"
        )}
      >
        <span className="inline-flex min-w-0 items-center gap-2 leading-none">
          {selected?.dotColor ? (
            <span
              className="h-2 w-2 shrink-0 rounded-full"
              style={{ backgroundColor: selected.dotColor }}
              aria-hidden="true"
            />
          ) : null}
          <span className="truncate">{selected?.label}</span>
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-180 text-primary"
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-[100] max-h-60 overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors cursor-pointer",
                  isSelected
                    ? "bg-primary-soft font-semibold text-primary"
                    : "font-medium text-foreground hover:bg-muted"
                )}
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  {opt.dotColor ? (
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: opt.dotColor }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="truncate">{opt.label}</span>
                </span>
                {isSelected ? (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

const VISIBILITY_OPTIONS: CircleDropdownOption[] = [
  { value: "public", label: "Public (authenticated users)", dotColor: "var(--success)" },
  { value: "friends", label: "Friends only", dotColor: "var(--primary)" },
  { value: "private", label: "Private (only me)", dotColor: "var(--muted-foreground)" },
];

interface StudyCircleClientProps {
  initialData: StudyCircleData;
}

export function StudyCircleClient({ initialData }: StudyCircleClientProps) {
  const router = useRouter();

  // Search & invite state
  const [searchQuery, setSearchQuery] = React.useState("");
  const [searchResults, setSearchResults] = React.useState<StudentSearchResult[]>([]);
  const [searching, setSearching] = React.useState(false);
  const [inviteEmail, setInviteEmail] = React.useState("");
  const [lastInviteUrl, setLastInviteUrl] = React.useState<string | null>(null);

  // Leaderboard toggle
  const [boardPeriod, setBoardPeriod] = React.useState<"weekly" | "monthly">("weekly");

  // Dialogs
  const [groupDialogOpen, setGroupDialogOpen] = React.useState(false);
  const [privacyDialogOpen, setPrivacyDialogOpen] = React.useState(false);
  const [challengeDialogOpen, setChallengeDialogOpen] = React.useState(false);
  const [shareGoalDialogOpen, setShareGoalDialogOpen] = React.useState(false);

  // Form states
  const [groupName, setGroupName] = React.useState("");
  const [groupDesc, setGroupDesc] = React.useState("");
  const [groupPrivate, setGroupPrivate] = React.useState(true);

  const [challengeGroupId, setChallengeGroupId] = React.useState(
    initialData.groups[0]?.id ?? ""
  );
  const [challengeTitle, setChallengeTitle] = React.useState("");
  const [challengeType, setChallengeType] = React.useState<
    "focus_minutes" | "streak_days" | "tasks_completed"
  >("focus_minutes");
  const [challengeTarget, setChallengeTarget] = React.useState("600");
  const [challengeEndsAt, setChallengeEndsAt] = React.useState("");

  const [shareGroupId, setShareGroupId] = React.useState(
    initialData.groups[0]?.id ?? ""
  );
  const [shareTitle, setShareTitle] = React.useState("");
  const [shareTargetMins, setShareTargetMins] = React.useState("180");

  const [privacy, setPrivacy] = React.useState<CirclePrivacySettings>(
    initialData.privacy
  );

  // Lightweight visibility-aware polling for local PostgreSQL group updates
  React.useEffect(() => {
    if (!initialData.authenticated) return;
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        router.refresh();
      }
    }, 20_000);
    return () => window.clearInterval(interval);
  }, [initialData.authenticated, router]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSearching(true);
    try {
      const res = await searchStudents(searchQuery);
      if (res.success && res.data) {
        setSearchResults(res.data);
        if (res.data.length === 0) toast.info("No matching students found.");
      } else {
        toast.error(res.error || "Search failed.");
      }
    } finally {
      setSearching(false);
    }
  };

  const handleSendEmailInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await sendEmailInvitation(inviteEmail);
    if (res.success && res.data) {
      setLastInviteUrl(res.data.inviteUrl);
      setInviteEmail("");
      toast.success(res.message || "Invitation created.");
    } else {
      toast.error(res.error || "Could not send invitation.");
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createStudyGroup({
      name: groupName,
      description: groupDesc,
      isPrivate: groupPrivate,
    });
    if (res.success) {
      toast.success("Study group created!");
      setGroupName("");
      setGroupDesc("");
      setGroupDialogOpen(false);
      router.refresh();
    } else {
      toast.error(res.error || "Could not create group.");
    }
  };

  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await createGroupChallenge({
      groupId: challengeGroupId,
      title: challengeTitle,
      challengeType,
      targetValue: Number(challengeTarget) || 600,
      endsAt: challengeEndsAt || undefined,
    });
    if (res.success) {
      toast.success("Challenge created!");
      setChallengeTitle("");
      setChallengeDialogOpen(false);
      router.refresh();
    } else {
      toast.error(res.error || "Could not create challenge.");
    }
  };

  const handleShareGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await shareGoalWithGroup({
      groupId: shareGroupId,
      title: shareTitle,
      targetMinutes: Number(shareTargetMins) || 120,
    });
    if (res.success) {
      toast.success("Goal shared with group!");
      setShareTitle("");
      setShareGoalDialogOpen(false);
      router.refresh();
    } else {
      toast.error(res.error || "Could not share goal.");
    }
  };

  const handleSavePrivacy = async () => {
    const res = await updatePrivacySettings(privacy);
    if (res.success) {
      toast.success("Privacy settings saved.");
      setPrivacyDialogOpen(false);
    } else {
      toast.error(res.error || "Could not save privacy settings.");
    }
  };

  const activeLeaderboard =
    boardPeriod === "weekly"
      ? initialData.weeklyLeaderboard
      : initialData.monthlyLeaderboard;

  return (
    <div className="space-y-6">
      {initialData.error ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-2xl border border-warning/30 bg-warning-soft p-4 text-sm text-foreground sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-warning" />
            <span>{initialData.error}</span>
          </div>
          {!initialData.authenticated && initialData.configured ? (
            <Button size="sm" asChild className="shrink-0">
              <Link href="/login">Sign in</Link>
            </Button>
          ) : null}
        </div>
      ) : null}

      <FadeIn>
        <PageHeader
          badge="Study Circle"
          title="Friends, Groups & Accountability"
          description="Connect safely with classmates, share selected goals, join study challenges, and compare verified focus hours."
          actions={
            <>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPrivacyDialogOpen(true)}
              >
                <Shield className="h-4 w-4" />
                Privacy
              </Button>
              <Button
                size="sm"
                disabled={!initialData.authenticated}
                onClick={() => setGroupDialogOpen(true)}
              >
                <Plus className="h-4 w-4" />
                Create Group
              </Button>
            </>
          }
        />
      </FadeIn>

      <Tabs defaultValue="friends" className="w-full space-y-5">
        <div className="overflow-x-auto pb-1">
          <TabsList className="w-max sm:w-auto">
            <TabsTrigger value="friends" className="gap-1.5">
              <UserPlus className="h-3.5 w-3.5" />
              Friends
            </TabsTrigger>
            <TabsTrigger value="groups" className="gap-1.5">
              <Users className="h-3.5 w-3.5" />
              My Groups
            </TabsTrigger>
            <TabsTrigger value="leaderboard" className="gap-1.5">
              <Trophy className="h-3.5 w-3.5" />
              Leaderboard
            </TabsTrigger>
            <TabsTrigger value="challenges" className="gap-1.5">
              <Flag className="h-3.5 w-3.5" />
              Challenges
            </TabsTrigger>
            <TabsTrigger value="activity" className="gap-1.5">
              <Activity className="h-3.5 w-3.5" />
              Activity
            </TabsTrigger>
          </TabsList>
        </div>

        {/* FRIENDS TAB */}
        <TabsContent value="friends" className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Search by username */}
            <Card>
              <CardHeader>
                <CardTitle>Find Students</CardTitle>
                <CardDescription>
                  Search by username (private profiles remain hidden).
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleSearch} className="flex gap-2">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search username..."
                      className="pl-9"
                    />
                  </div>
                  <Button type="submit" disabled={searching || !initialData.authenticated}>
                    Search
                  </Button>
                </form>

                {searchResults.length > 0 ? (
                  <ul className="space-y-2">
                    {searchResults.map((student) => (
                      <li
                        key={student.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar className="h-8.5 w-8.5">
                            <AvatarFallback>
                              {student.fullName.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {student.fullName}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              @{student.username}
                            </p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="soft"
                          onClick={async () => {
                            const res = await sendFriendRequest(student.id);
                            if (res.success) toast.success(res.message || "Sent!");
                            else toast.error(res.error || "Failed.");
                          }}
                        >
                          Add
                        </Button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </CardContent>
            </Card>

            {/* Invite via Email / Shareable Link (Resend) */}
            <Card>
              <CardHeader>
                <CardTitle>Invite via Email or Link</CardTitle>
                <CardDescription>
                  Send a 7-day expiring invitation via Resend or copy the link.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <form onSubmit={handleSendEmailInvite} className="flex gap-2">
                  <Input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="friend@university.edu"
                    required
                  />
                  <Button type="submit" disabled={!initialData.authenticated}>
                    <Mail className="h-4 w-4" />
                    Invite
                  </Button>
                </form>

                {lastInviteUrl ? (
                  <div className="flex items-center gap-2 rounded-xl border border-border bg-muted/50 p-2.5">
                    <span className="flex-1 truncate font-mono text-[11px] text-foreground">
                      {lastInviteUrl}
                    </span>
                    <Button
                      variant="outline"
                      size="icon-sm"
                      onClick={() => {
                        void navigator.clipboard.writeText(lastInviteUrl);
                        toast.success("Invite link copied!");
                      }}
                      aria-label="Copy invite link"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>

          {/* Pending Requests */}
          {initialData.invitations.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Pending Friend Requests</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2.5">
                {initialData.invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {inv.peerName}
                      </p>
                      <p className="text-xs text-muted-foreground capitalize">
                        {inv.direction} request
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {inv.direction === "incoming" ? (
                        <>
                          <Button
                            size="sm"
                            onClick={async () => {
                              const res = await respondToFriendInvitation(inv.id, "accept");
                              if (res.success) {
                                toast.success(res.message);
                                router.refresh();
                              }
                            }}
                          >
                            <Check className="h-3.5 w-3.5" />
                            Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={async () => {
                              const res = await respondToFriendInvitation(inv.id, "decline");
                              if (res.success) {
                                toast.info(res.message);
                                router.refresh();
                              }
                            }}
                          >
                            <X className="h-3.5 w-3.5" />
                            Decline
                          </Button>
                        </>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={async () => {
                            const res = await respondToFriendInvitation(inv.id, "cancel");
                            if (res.success) {
                              toast.info(res.message);
                              router.refresh();
                            }
                          }}
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {/* Friends List */}
          <Card>
            <CardHeader>
              <CardTitle>Your Friends ({initialData.friends.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {initialData.friends.length === 0 ? (
                <EmptyState
                  icon={UserPlus}
                  title="No friends connected yet"
                  description="Search classmates by username or send an email invite to start studying together."
                />
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {initialData.friends.map((friend) => (
                    <div
                      key={friend.friendshipId}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback>
                            {friend.fullName.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <p className="text-sm font-medium text-foreground truncate">
                          {friend.fullName}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-muted-foreground hover:text-destructive"
                        onClick={async () => {
                          const res = await removeFriend(friend.friendshipId);
                          if (res.success) {
                            toast.info("Friend removed.");
                            router.refresh();
                          }
                        }}
                        aria-label="Remove friend"
                      >
                        <UserMinus className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* MY GROUPS TAB */}
        <TabsContent value="groups" className="space-y-4">
          <div className="flex flex-wrap justify-end gap-2">
            {initialData.groups.length > 0 ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShareGroupId(initialData.groups[0].id);
                  setShareGoalDialogOpen(true);
                }}
              >
                <Target className="h-4 w-4" />
                Share a Goal
              </Button>
            ) : null}
            <Button
              size="sm"
              disabled={!initialData.authenticated}
              onClick={() => setGroupDialogOpen(true)}
            >
              <Plus className="h-4 w-4" />
              New Group
            </Button>
          </div>

          {initialData.groups.length === 0 ? (
            <EmptyState
              icon={Users}
              title="You haven't joined any study groups yet"
              description="Create a private group for your course or exam prep to share goals and run challenges."
              action={
                initialData.authenticated ? (
                  <Button size="sm" onClick={() => setGroupDialogOpen(true)}>
                    Create Study Group
                  </Button>
                ) : null
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {initialData.groups.map((group) => (
                <Card key={group.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-semibold text-foreground">
                        {group.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">
                        {group.description || "Private study circle"}
                      </p>
                    </div>
                    <Badge variant="default" className="capitalize text-[10px]">
                      {group.role}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-3">
                    <Badge variant="muted" className="text-[10px]">
                      {group.isPrivate ? "Private" : "Open"}
                    </Badge>
                    {group.role !== "owner" ? (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-destructive"
                        onClick={async () => {
                          const res = await leaveStudyGroup(group.id);
                          if (res.success) {
                            toast.info("Left group.");
                            router.refresh();
                          }
                        }}
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        Leave
                      </Button>
                    ) : null}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* LEADERBOARD TAB */}
        <TabsContent value="leaderboard" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-4.5 w-4.5 text-warning" />
                  Study Leaderboard
                </CardTitle>
                <CardDescription>
                  Verified completed study sessions only (breaks excluded, opt-in members).
                </CardDescription>
              </div>
              <div className="flex gap-1.5">
                <Button
                  size="sm"
                  variant={boardPeriod === "weekly" ? "default" : "outline"}
                  onClick={() => setBoardPeriod("weekly")}
                >
                  Weekly
                </Button>
                <Button
                  size="sm"
                  variant={boardPeriod === "monthly" ? "default" : "outline"}
                  onClick={() => setBoardPeriod("monthly")}
                >
                  Monthly
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {activeLeaderboard.length === 0 ? (
                <EmptyState
                  icon={Trophy}
                  title="No leaderboard entries yet"
                  description="Complete a focus session to appear on your Study Circle leaderboard."
                />
              ) : (
                <ul className="space-y-2.5">
                  {activeLeaderboard.map((entry, idx) => (
                    <li
                      key={entry.userId}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border p-3.5"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-6 font-mono text-sm font-bold text-primary">
                          #{idx + 1}
                        </span>
                        <Avatar className="h-9 w-9">
                          <AvatarFallback>
                            {entry.fullName.slice(0, 2).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-foreground truncate">
                            {entry.fullName}
                            {entry.userId === initialData.userId ? " (You)" : ""}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {entry.sessionsCompleted} sessions ·{" "}
                            {entry.sharedGoalsCompleted} shared goals
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-bold text-foreground shrink-0">
                        {formatMinutesToHours(entry.totalMinutes)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* CHALLENGES TAB */}
        <TabsContent value="challenges" className="space-y-4">
          <div className="flex justify-end">
            <Button
              size="sm"
              disabled={initialData.groups.length === 0}
              onClick={() => {
                setChallengeGroupId(initialData.groups[0]?.id ?? "");
                setChallengeDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              Create Challenge
            </Button>
          </div>

          {initialData.challenges.length === 0 ? (
            <EmptyState
              icon={Flag}
              title="No active challenges"
              description="Create a group challenge like 'Study 10 hours this week' to motivate everyone."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {initialData.challenges.map((ch) => (
                <Card key={ch.id} className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground">{ch.groupName}</p>
                      <h3 className="font-display text-base font-semibold text-foreground">
                        {ch.title}
                      </h3>
                    </div>
                    <Badge variant="accent" className="capitalize text-[10px]">
                      {ch.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Target: {ch.targetValue}{" "}
                    {ch.challengeType === "focus_minutes"
                      ? "minutes"
                      : ch.challengeType === "streak_days"
                        ? "streak days"
                        : "tasks"}
                    {ch.endsAt ? ` · Ends ${ch.endsAt.slice(0, 10)}` : ""}
                  </p>
                  <Progress
                    value={
                      ch.targetValue > 0
                        ? Math.min(100, (ch.currentValue / ch.targetValue) * 100)
                        : 0
                    }
                    indicatorClassName="bg-accent"
                  />
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* ACTIVITY TAB */}
        <TabsContent value="activity">
          <Card>
            <CardHeader>
              <CardTitle>Group Activity Feed</CardTitle>
              <CardDescription>
                Updates stream in real time for authorized group members.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {initialData.activities.length === 0 ? (
                <EmptyState
                  icon={Activity}
                  title="No group activity yet"
                  description="Join a study group to see member milestones and updates here."
                />
              ) : (
                <ul className="divide-y divide-border">
                  {initialData.activities.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 py-3 text-sm"
                    >
                      <div>
                        <span className="font-semibold text-foreground">
                          {item.actorName}
                        </span>{" "}
                        <span className="text-muted-foreground">
                          {item.activityType.replace("_", " ")} in {item.groupName}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {new Date(item.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create Group Modal */}
      <Dialog open={groupDialogOpen} onOpenChange={setGroupDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Study Group</DialogTitle>
            <DialogDescription>
              You will be assigned the Owner role automatically.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateGroup} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="sg-name">Group name</Label>
              <Input
                id="sg-name"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g. Calculus Finals Squad"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sg-desc">Description</Label>
              <Input
                id="sg-desc"
                value={groupDesc}
                onChange={(e) => setGroupDesc(e.target.value)}
                placeholder="What is this group focused on?"
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="sg-private">Private group (invite only)</Label>
              <Switch
                id="sg-private"
                checked={groupPrivate}
                onCheckedChange={setGroupPrivate}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setGroupDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Group</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Share Goal Modal */}
      <Dialog open={shareGoalDialogOpen} onOpenChange={setShareGoalDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share a Goal</DialogTitle>
            <DialogDescription>
              Private planner goals are never shared automatically. Choose what
              to post to your group.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleShareGoal} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="sh-group">Study group</Label>
              <CircleDropdown
                id="sh-group"
                value={shareGroupId}
                onChange={setShareGroupId}
                options={initialData.groups.map((g) => ({
                  value: g.id,
                  label: g.name,
                }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sh-title">Shared goal title</Label>
              <Input
                id="sh-title"
                value={shareTitle}
                onChange={(e) => setShareTitle(e.target.value)}
                placeholder="e.g. Finish Linear Algebra Chapter 5"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="sh-mins">Target minutes</Label>
              <Input
                id="sh-mins"
                type="number"
                min={0}
                value={shareTargetMins}
                onChange={(e) => setShareTargetMins(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShareGoalDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Share Goal</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create Challenge Modal */}
      <Dialog open={challengeDialogOpen} onOpenChange={setChallengeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Group Challenge</DialogTitle>
            <DialogDescription>
              Requires Owner or Admin role inside the selected group.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateChallenge} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="ch-group">Group</Label>
              <CircleDropdown
                id="ch-group"
                value={challengeGroupId}
                onChange={setChallengeGroupId}
                options={initialData.groups.map((g) => ({
                  value: g.id,
                  label: g.name,
                }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ch-title">Challenge title</Label>
              <Input
                id="ch-title"
                value={challengeTitle}
                onChange={(e) => setChallengeTitle(e.target.value)}
                placeholder="e.g. Study 10 hours this week"
                required
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="ch-type">Metric</Label>
                <CircleDropdown
                  id="ch-type"
                  value={challengeType}
                  onChange={(v) =>
                    setChallengeType(
                      v as "focus_minutes" | "streak_days" | "tasks_completed"
                    )
                  }
                  options={[
                    { value: "focus_minutes", label: "Focus minutes" },
                    { value: "streak_days", label: "Streak days" },
                    { value: "tasks_completed", label: "Tasks completed" },
                  ]}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ch-target">Target</Label>
                <Input
                  id="ch-target"
                  type="number"
                  min={1}
                  value={challengeTarget}
                  onChange={(e) => setChallengeTarget(e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="ch-end">Deadline (optional)</Label>
              <DatePicker
                id="ch-end"
                value={challengeEndsAt}
                onChange={setChallengeEndsAt}
                placeholder="Select deadline"
                align="left"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setChallengeDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create Challenge</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Privacy Settings Modal */}
      <Dialog open={privacyDialogOpen} onOpenChange={setPrivacyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Study Circle Privacy</DialogTitle>
            <DialogDescription>
              Control exactly what friends and study groups can see.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {(
              [
                { key: "profileVisibility", label: "Profile visibility" },
                { key: "statsVisibility", label: "Study statistics visibility" },
                { key: "sharedGoalVisibility", label: "Shared goal visibility" },
                { key: "statusVisibility", label: "Study status visibility" },
              ] as const
            ).map((field) => (
              <div key={field.key} className="space-y-1.5">
                <Label htmlFor={`priv-${field.key}`}>{field.label}</Label>
                <CircleDropdown
                  id={`priv-${field.key}`}
                  value={privacy[field.key]}
                  onChange={(v) =>
                    setPrivacy((prev) => ({
                      ...prev,
                      [field.key]: v as VisibilityLevel,
                    }))
                  }
                  options={VISIBILITY_OPTIONS}
                />
              </div>
            ))}

            <div className="flex items-center justify-between border-t border-border/70 pt-3">
              <Label htmlFor="priv-lb" className="cursor-pointer">
                Participate in leaderboards
              </Label>
              <Switch
                id="priv-lb"
                checked={privacy.leaderboardOptIn}
                onCheckedChange={(checked) =>
                  setPrivacy((prev) => ({ ...prev, leaderboardOptIn: checked }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPrivacyDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSavePrivacy}>Save Privacy</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
