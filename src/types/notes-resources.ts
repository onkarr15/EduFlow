import type { Json, ResourceType } from "@/types/database";

export interface SimpleSubject {
  id: string;
  name: string;
  color: string;
}

export interface SimpleGoal {
  id: string;
  title: string;
}

export interface NoteTagItem {
  id: string;
  name: string;
  color: string;
}

export interface NoteItem {
  id: string;
  title: string;
  content: string;
  contentJson: Json | null;
  subjectId: string | null;
  subjectName: string | null;
  subjectColor: string | null;
  goalId: string | null;
  goalTitle: string | null;
  tagIds: string[];
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotesPageData {
  configured: boolean;
  authenticated: boolean;
  error: string | null;
  subjects: SimpleSubject[];
  goals: SimpleGoal[];
  tags: NoteTagItem[];
  notes: NoteItem[];
}

export interface ResourceFolderItem {
  id: string;
  name: string;
  parentId: string | null;
}

export interface ResourceItem {
  id: string;
  title: string;
  description: string | null;
  resourceType: ResourceType;
  subjectId: string | null;
  subjectName: string | null;
  subjectColor: string | null;
  folderId: string | null;
  folderName: string | null;
  url: string | null;
  storagePath: string | null;
  fileSizeBytes: number | null;
  mimeType: string | null;
  tags: string[];
  isBookmarked: boolean;
  createdAt: string;
}

export interface ResourcesPageData {
  configured: boolean;
  authenticated: boolean;
  userId: string | null;
  error: string | null;
  subjects: SimpleSubject[];
  folders: ResourceFolderItem[];
  resources: ResourceItem[];
}
