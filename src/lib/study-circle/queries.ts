import { getAuthenticatedUser } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import type {
  CirclePrivacySettings,
  LeaderboardEntry,
  StudyCircleData,
} from "@/types/study-circle";

const DEFAULT_PRIVACY: CirclePrivacySettings = {
  profileVisibility: "friends",
  statsVisibility: "friends",
  sharedGoalVisibility: "friends",
  leaderboardOptIn: true,
  statusVisibility: "friends",
};

function isStudyType(t: string): boolean {
  return t !== "short_break" && t !== "long_break";
}

export async function getStudyCircleData(): Promise<StudyCircleData> {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return {
        configured: true,
        authenticated: false,
        userId: null,
        error: "Please sign in to connect with friends and join study groups.",
        friends: [],
        invitations: [],
        groups: [],
        groupInvitations: [],
        weeklyLeaderboard: [],
        monthlyLeaderboard: [],
        challenges: [],
        activities: [],
        privacy: DEFAULT_PRIVACY,
      };
    }

    const [prefs, friendships, invitations, memberships, groupInvites] =
      await Promise.all([
        prisma.userPreferences.findUnique({ where: { userId: user.id } }),
        prisma.friendship.findMany({
          where: { OR: [{ userId: user.id }, { friendId: user.id }] },
          include: {
            user: { include: { profile: true } },
            friend: { include: { profile: true } },
          },
        }),
        prisma.friendInvitation.findMany({
          where: {
            status: "pending",
            OR: [{ senderId: user.id }, { recipientId: user.id }],
          },
          include: {
            sender: { include: { profile: true } },
            recipient: { include: { profile: true } },
          },
          orderBy: { createdAt: "desc" },
        }),
        prisma.groupMember.findMany({
          where: { userId: user.id },
          include: {
            group: { include: { _count: { select: { members: true } } } },
          },
        }),
        prisma.groupInvitation.findMany({
          where: { inviteeId: user.id, status: "pending" },
          include: { group: true },
        }),
      ]);

    const groupIds = memberships.map((m) => m.groupId);
    const friendUserIds = friendships.map((f) =>
      f.userId === user.id ? f.friendId : f.userId
    );
    const leaderboardUserIds = Array.from(new Set([user.id, ...friendUserIds]));

    const weekAgo = new Date(Date.now() - 7 * 86_400_000);
    const monthAgo = new Date(Date.now() - 30 * 86_400_000);

    const [challenges, activities, boardUsers, sessions] = await Promise.all([
      groupIds.length > 0
        ? prisma.groupChallenge.findMany({
            where: { groupId: { in: groupIds } },
            include: { group: true },
            orderBy: { createdAt: "desc" },
            take: 20,
          })
        : Promise.resolve([]),
      groupIds.length > 0
        ? prisma.groupActivity.findMany({
            where: { groupId: { in: groupIds } },
            include: { group: true, user: { include: { profile: true } } },
            orderBy: { createdAt: "desc" },
            take: 25,
          })
        : Promise.resolve([]),
      prisma.user.findMany({
        where: {
          id: { in: leaderboardUserIds },
          OR: [
            { id: user.id },
            { preferences: { leaderboardOptIn: true } },
          ],
        },
        include: { profile: true },
      }),
      prisma.focusSession.findMany({
        where: {
          userId: { in: leaderboardUserIds },
          status: "completed",
          startedAt: { gte: monthAgo },
        },
      }),
    ]);

    const buildBoard = (since: Date): LeaderboardEntry[] =>
      boardUsers
        .map((u) => {
          const userSessions = sessions.filter(
            (s) =>
              s.userId === u.id &&
              isStudyType(s.sessionType) &&
              (s.endedAt ?? s.startedAt) >= since
          );
          const totalMinutes = Math.round(
            userSessions.reduce((sum, s) => sum + s.actualDuration / 60, 0)
          );
          return {
            userId: u.id,
            fullName: u.profile?.fullName || u.email.split("@")[0],
            username: u.profile?.username ?? null,
            avatarUrl: u.profile?.avatarUrl ?? null,
            totalMinutes,
            sessionsCompleted: userSessions.length,
            sharedGoalsCompleted: 0,
          };
        })
        .sort((a, b) => b.totalMinutes - a.totalMinutes);

    return {
      configured: true,
      authenticated: true,
      userId: user.id,
      error: null,
      friends: friendships.map((f) => {
        const peer = f.userId === user.id ? f.friend : f.user;
        return {
          friendshipId: f.id,
          userId: peer.id,
          username: peer.profile?.username ?? null,
          fullName: peer.profile?.fullName || peer.email.split("@")[0],
          avatarUrl: peer.profile?.avatarUrl ?? null,
        };
      }),
      invitations: invitations.map((inv) => {
        const isOutgoing = inv.senderId === user.id;
        const peer = isOutgoing ? inv.recipient : inv.sender;
        return {
          id: inv.id,
          senderId: inv.senderId,
          recipientId: inv.recipientId,
          direction: isOutgoing ? "outgoing" : "incoming",
          peerName:
            peer?.profile?.fullName || inv.inviteEmail || "Pending student",
          peerUsername: peer?.profile?.username ?? null,
          inviteEmail: inv.inviteEmail,
          inviteToken: inv.inviteToken,
          status: inv.status,
          expiresAt: inv.expiresAt.toISOString(),
          createdAt: inv.createdAt.toISOString(),
        };
      }),
      groups: memberships.map((m) => ({
        id: m.group.id,
        name: m.group.name,
        description: m.group.description,
        avatarUrl: m.group.avatarUrl,
        isPrivate: m.group.isPrivate,
        role: m.role,
        memberCount: m.group._count.members,
        createdAt: m.group.createdAt.toISOString(),
      })),
      groupInvitations: groupInvites.map((inv) => ({
        id: inv.id,
        groupId: inv.groupId,
        groupName: inv.group.name,
        inviterId: inv.inviterId,
        status: inv.status,
        inviteToken: inv.inviteToken,
        expiresAt: inv.expiresAt.toISOString(),
      })),
      weeklyLeaderboard: buildBoard(weekAgo),
      monthlyLeaderboard: buildBoard(monthAgo),
      challenges: challenges.map((c) => ({
        id: c.id,
        groupId: c.groupId,
        groupName: c.group.name,
        title: c.title,
        description: c.description,
        challengeType: c.challengeType as
          | "focus_minutes"
          | "streak_days"
          | "tasks_completed",
        targetValue: c.targetValue,
        currentValue: 0,
        status: c.status as "upcoming" | "active" | "completed" | "cancelled",
        endsAt: c.endsAt ? c.endsAt.toISOString() : null,
      })),
      activities: activities.map((a) => ({
        id: a.id,
        groupId: a.groupId,
        groupName: a.group.name,
        actorName:
          a.userId === user.id
            ? "You"
            : a.user.profile?.fullName || "Member",
        activityType: a.activityType,
        createdAt: a.createdAt.toISOString(),
      })),
      privacy: {
        profileVisibility: prefs?.profileVisibility ?? "friends",
        statsVisibility: prefs?.statsVisibility ?? "friends",
        sharedGoalVisibility: "friends",
        leaderboardOptIn: prefs?.leaderboardOptIn ?? true,
        statusVisibility: "friends",
      },
    };
  } catch (error) {
    console.error("Failed to load PostgreSQL Study Circle:", error);
    return {
      configured: true,
      authenticated: false,
      userId: null,
      error: "Unable to load Study Circle from PostgreSQL.",
      friends: [],
      invitations: [],
      groups: [],
      groupInvitations: [],
      weeklyLeaderboard: [],
      monthlyLeaderboard: [],
      challenges: [],
      activities: [],
      privacy: DEFAULT_PRIVACY,
    };
  }
}
