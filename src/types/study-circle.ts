import type { GroupRole, InvitationStatus } from "@/types/database";

export type VisibilityLevel = "public" | "friends" | "private";

export interface StudentSearchResult {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface FriendItem {
  friendshipId: string;
  userId: string;
  username: string | null;
  fullName: string;
  avatarUrl: string | null;
}

export interface FriendInvitationItem {
  id: string;
  senderId: string;
  recipientId: string | null;
  direction: "incoming" | "outgoing";
  peerName: string;
  peerUsername: string | null;
  inviteEmail: string | null;
  inviteToken: string;
  status: InvitationStatus;
  expiresAt: string;
  createdAt: string;
}

export interface StudyGroupItem {
  id: string;
  name: string;
  description: string | null;
  avatarUrl: string | null;
  isPrivate: boolean;
  role: GroupRole;
  memberCount: number;
  createdAt: string;
}

export interface GroupInvitationItem {
  id: string;
  groupId: string;
  groupName: string;
  inviterId: string;
  status: InvitationStatus;
  inviteToken: string;
  expiresAt: string;
}

export interface LeaderboardEntry {
  userId: string;
  fullName: string;
  username: string | null;
  avatarUrl: string | null;
  totalMinutes: number;
  sessionsCompleted: number;
  sharedGoalsCompleted: number;
}

export interface ChallengeItem {
  id: string;
  groupId: string;
  groupName: string;
  title: string;
  description: string | null;
  challengeType: "focus_minutes" | "streak_days" | "tasks_completed";
  targetValue: number;
  currentValue: number;
  status: "upcoming" | "active" | "completed" | "cancelled";
  endsAt: string | null;
}

export interface GroupActivityItem {
  id: string;
  groupId: string;
  groupName: string;
  actorName: string;
  activityType: string;
  createdAt: string;
}

export interface CirclePrivacySettings {
  profileVisibility: VisibilityLevel;
  statsVisibility: VisibilityLevel;
  sharedGoalVisibility: VisibilityLevel;
  leaderboardOptIn: boolean;
  statusVisibility: VisibilityLevel;
}

export interface StudyCircleData {
  configured: boolean;
  authenticated: boolean;
  userId: string | null;
  error: string | null;
  friends: FriendItem[];
  invitations: FriendInvitationItem[];
  groups: StudyGroupItem[];
  groupInvitations: GroupInvitationItem[];
  weeklyLeaderboard: LeaderboardEntry[];
  monthlyLeaderboard: LeaderboardEntry[];
  challenges: ChallengeItem[];
  activities: GroupActivityItem[];
  privacy: CirclePrivacySettings;
}
