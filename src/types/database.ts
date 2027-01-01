export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type ThemePreference = "light" | "dark" | "system";
export type GoalStatus = "active" | "completed" | "paused" | "archived";
export type PriorityLevel = "low" | "medium" | "high" | "urgent";
export type TaskStatus = "todo" | "in_progress" | "completed" | "cancelled";
export type SessionType =
  | "pomodoro"
  | "deep_work"
  | "custom"
  | "short_break"
  | "long_break";
export type SessionStatus = "planned" | "in_progress" | "completed" | "abandoned";
export type ResourceType =
  | "link"
  | "pdf"
  | "document"
  | "image"
  | "video"
  | "other";
export type GroupRole = "owner" | "admin" | "member";
export type InvitationStatus = "pending" | "accepted" | "declined" | "cancelled";
export type NotificationCategory =
  | "reminder"
  | "focus"
  | "circle"
  | "goal"
  | "system";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          full_name: string;
          username: string | null;
          email: string;
          avatar_url: string | null;
          timezone: string;
          theme: ThemePreference;
          study_preferences: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          username?: string | null;
          email: string;
          avatar_url?: string | null;
          timezone?: string;
          theme?: ThemePreference;
          study_preferences?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string;
          username?: string | null;
          email?: string;
          avatar_url?: string | null;
          timezone?: string;
          theme?: ThemePreference;
          study_preferences?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      subjects: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          code: string | null;
          color: string;
          target_hours_weekly: number;
          archived: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          code?: string | null;
          color?: string;
          target_hours_weekly?: number;
          archived?: boolean;
        };
        Update: {
          name?: string;
          code?: string | null;
          color?: string;
          target_hours_weekly?: number;
          archived?: boolean;
        };
        Relationships: [];
      };
      goals: {
        Row: {
          id: string;
          user_id: string;
          subject_id: string | null;
          title: string;
          description: string | null;
          status: GoalStatus;
          priority: Exclude<PriorityLevel, "urgent">;
          start_date: string | null;
          target_date: string | null;
          target_minutes: number;
          completed_minutes: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          subject_id?: string | null;
          title: string;
          description?: string | null;
          status?: GoalStatus;
          priority?: Exclude<PriorityLevel, "urgent">;
          start_date?: string | null;
          target_date?: string | null;
          target_minutes?: number;
          completed_minutes?: number;
        };
        Update: {
          subject_id?: string | null;
          title?: string;
          description?: string | null;
          status?: GoalStatus;
          priority?: Exclude<PriorityLevel, "urgent">;
          start_date?: string | null;
          target_date?: string | null;
          target_minutes?: number;
          completed_minutes?: number;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          user_id: string;
          subject_id: string | null;
          goal_id: string | null;
          title: string;
          description: string | null;
          status: TaskStatus;
          priority: PriorityLevel;
          estimated_minutes: number;
          actual_minutes: number;
          due_at: string | null;
          scheduled_start: string | null;
          scheduled_end: string | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          subject_id?: string | null;
          goal_id?: string | null;
          title: string;
          description?: string | null;
          status?: TaskStatus;
          priority?: PriorityLevel;
          estimated_minutes?: number;
          actual_minutes?: number;
          due_at?: string | null;
          scheduled_start?: string | null;
          scheduled_end?: string | null;
          completed_at?: string | null;
        };
        Update: {
          subject_id?: string | null;
          goal_id?: string | null;
          title?: string;
          description?: string | null;
          status?: TaskStatus;
          priority?: PriorityLevel;
          estimated_minutes?: number;
          actual_minutes?: number;
          due_at?: string | null;
          scheduled_start?: string | null;
          scheduled_end?: string | null;
          completed_at?: string | null;
        };
        Relationships: [];
      };
      focus_settings: {
        Row: {
          user_id: string;
          focus_duration_minutes: number;
          short_break_minutes: number;
          long_break_minutes: number;
          sessions_before_long_break: number;
          auto_start_breaks: boolean;
          auto_start_focus: boolean;
          sound_enabled: boolean;
          ambient_sound: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          focus_duration_minutes?: number;
          short_break_minutes?: number;
          long_break_minutes?: number;
          sessions_before_long_break?: number;
          auto_start_breaks?: boolean;
          auto_start_focus?: boolean;
          sound_enabled?: boolean;
          ambient_sound?: string;
        };
        Update: {
          focus_duration_minutes?: number;
          short_break_minutes?: number;
          long_break_minutes?: number;
          sessions_before_long_break?: number;
          auto_start_breaks?: boolean;
          auto_start_focus?: boolean;
          sound_enabled?: boolean;
          ambient_sound?: string;
        };
        Relationships: [];
      };
      study_sessions: {
        Row: {
          id: string;
          user_id: string;
          subject_id: string | null;
          task_id: string | null;
          session_type: SessionType;
          status: SessionStatus;
          planned_minutes: number;
          duration_minutes: number;
          notes: string | null;
          started_at: string | null;
          ended_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          subject_id?: string | null;
          task_id?: string | null;
          session_type?: SessionType;
          status?: SessionStatus;
          planned_minutes?: number;
          duration_minutes?: number;
          notes?: string | null;
          started_at?: string | null;
          ended_at?: string | null;
        };
        Update: {
          subject_id?: string | null;
          task_id?: string | null;
          session_type?: SessionType;
          status?: SessionStatus;
          planned_minutes?: number;
          duration_minutes?: number;
          notes?: string | null;
          started_at?: string | null;
          ended_at?: string | null;
        };
        Relationships: [];
      };
      daily_activity: {
        Row: {
          id: string;
          user_id: string;
          activity_date: string;
          focus_minutes: number;
          sessions_completed: number;
          tasks_completed: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          activity_date: string;
          focus_minutes?: number;
          sessions_completed?: number;
          tasks_completed?: number;
        };
        Update: {
          focus_minutes?: number;
          sessions_completed?: number;
          tasks_completed?: number;
        };
        Relationships: [];
      };
      study_streaks: {
        Row: {
          user_id: string;
          current_streak_days: number;
          longest_streak_days: number;
          last_active_date: string | null;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          current_streak_days?: number;
          longest_streak_days?: number;
          last_active_date?: string | null;
        };
        Update: {
          current_streak_days?: number;
          longest_streak_days?: number;
          last_active_date?: string | null;
        };
        Relationships: [];
      };
      notification_preferences: {
        Row: {
          user_id: string;
          session_reminders: boolean;
          deadline_alerts: boolean;
          circle_updates: boolean;
          weekly_digest: boolean;
          email_notifications: boolean;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          session_reminders?: boolean;
          deadline_alerts?: boolean;
          circle_updates?: boolean;
          weekly_digest?: boolean;
          email_notifications?: boolean;
        };
        Update: {
          session_reminders?: boolean;
          deadline_alerts?: boolean;
          circle_updates?: boolean;
          weekly_digest?: boolean;
          email_notifications?: boolean;
        };
        Relationships: [];
      };
      note_tags: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          color: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          color?: string;
        };
        Update: {
          name?: string;
          color?: string;
        };
        Relationships: [];
      };
      notes: {
        Row: {
          id: string;
          user_id: string;
          subject_id: string | null;
          goal_id: string | null;
          title: string;
          content: string;
          content_json: Json | null;
          tag_ids: string[];
          attachment_path: string | null;
          is_pinned: boolean;
          is_archived: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          subject_id?: string | null;
          goal_id?: string | null;
          title: string;
          content?: string;
          content_json?: Json | null;
          tag_ids?: string[];
          attachment_path?: string | null;
          is_pinned?: boolean;
          is_archived?: boolean;
        };
        Update: {
          subject_id?: string | null;
          goal_id?: string | null;
          title?: string;
          content?: string;
          content_json?: Json | null;
          tag_ids?: string[];
          attachment_path?: string | null;
          is_pinned?: boolean;
          is_archived?: boolean;
        };
        Relationships: [];
      };
      resource_folders: {
        Row: {
          id: string;
          user_id: string;
          parent_id: string | null;
          name: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          parent_id?: string | null;
          name: string;
        };
        Update: {
          parent_id?: string | null;
          name?: string;
        };
        Relationships: [];
      };
      resources: {
        Row: {
          id: string;
          user_id: string;
          subject_id: string | null;
          folder_id: string | null;
          title: string;
          description: string | null;
          resource_type: ResourceType;
          url: string | null;
          storage_path: string | null;
          file_size_bytes: number | null;
          mime_type: string | null;
          tags: string[];
          is_bookmarked: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          subject_id?: string | null;
          folder_id?: string | null;
          title: string;
          description?: string | null;
          resource_type?: ResourceType;
          url?: string | null;
          storage_path?: string | null;
          file_size_bytes?: number | null;
          mime_type?: string | null;
          tags?: string[];
          is_bookmarked?: boolean;
        };
        Update: {
          subject_id?: string | null;
          folder_id?: string | null;
          title?: string;
          description?: string | null;
          resource_type?: ResourceType;
          url?: string | null;
          storage_path?: string | null;
          file_size_bytes?: number | null;
          mime_type?: string | null;
          tags?: string[];
          is_bookmarked?: boolean;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          body: string | null;
          category: NotificationCategory;
          is_read: boolean;
          action_url: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          body?: string | null;
          category?: NotificationCategory;
          is_read?: boolean;
          action_url?: string | null;
        };
        Update: {
          title?: string;
          body?: string | null;
          category?: NotificationCategory;
          is_read?: boolean;
          action_url?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_group_member: {
        Args: { target_group_id: string };
        Returns: boolean;
      };
      is_group_admin: {
        Args: { target_group_id: string };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
