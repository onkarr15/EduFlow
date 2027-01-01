"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  BookOpen,
  Check,
  ChevronDown,
  Eye,
  FileText,
  Loader2,
  Pencil,
  Pin,
  PinOff,
  Plus,
  Save,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import {
  createNote,
  deleteNote,
  saveNote,
  togglePinNote,
} from "@/actions/notes";
import { createSubject, deleteSubject } from "@/actions/planner";
import { TiptapEditor } from "@/components/notes/tiptap-editor";
import { FadeIn } from "@/components/shared/motion-primitives";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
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
import { cn } from "@/lib/utils";
import type { Json } from "@/types/database";
import type { NoteItem, NotesPageData } from "@/types/notes-resources";

type SaveStatus = "saved" | "dirty" | "saving" | "error";

interface NotesDropdownOption {
  value: string;
  label: string;
  dotColor?: string;
}

function NotesDropdown({
  ariaLabel,
  value,
  onChange,
  options,
  leadingIcon,
  className,
}: {
  ariaLabel: string;
  value: string;
  onChange: (value: string) => void;
  options: NotesDropdownOption[];
  leadingIcon?: React.ReactNode;
  className?: string;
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
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-9 w-full items-center justify-between gap-2 whitespace-nowrap rounded-lg border bg-card px-3 text-left text-xs font-medium text-foreground shadow-xs transition-colors hover:border-border hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
          open ? "border-primary ring-2 ring-ring/40" : "border-input"
        )}
      >
        <span className="inline-flex min-w-0 items-center gap-2 leading-none">
          {leadingIcon}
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
            "h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
            open && "rotate-180 text-primary"
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="listbox"
          className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 max-h-60 min-w-[180px] overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg"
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
                  "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition-colors cursor-pointer",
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

const SUBJECT_COLORS = [
  "#56634d",
  "#78866b",
  "#b97858",
  "#d8b875",
  "#75899a",
  "#b9685e",
];

interface NotesClientProps {
  initialData: NotesPageData;
}

export function NotesClient({ initialData }: NotesClientProps) {
  const [notes, setNotes] = React.useState<NoteItem[]>(initialData.notes);
  const [subjects, setSubjects] = React.useState(initialData.subjects);
  const [selectedId, setSelectedId] = React.useState<string | null>(
    initialData.notes[0]?.id ?? null
  );
  const [search, setSearch] = React.useState("");
  const [subjectFilter, setSubjectFilter] = React.useState("all");
  const [showNewSubject, setShowNewSubject] = React.useState(false);
  const [newSubjectName, setNewSubjectName] = React.useState("");
  const [newSubjectColor, setNewSubjectColor] = React.useState(
    SUBJECT_COLORS[0]
  );
  const [creatingSubject, setCreatingSubject] = React.useState(false);
  const [saveStatus, setSaveStatus] = React.useState<SaveStatus>("saved");
  const [creating, setCreating] = React.useState(false);
  const [viewMode, setViewMode] = React.useState<"editor" | "saved">("editor");
  const [viewingNote, setViewingNote] = React.useState<NoteItem | null>(null);

  const selectedNote = React.useMemo(
    () => notes.find((n) => n.id === selectedId) ?? null,
    [notes, selectedId]
  );

  // Local editable draft synced when switching note
  const [draftTitle, setDraftTitle] = React.useState(selectedNote?.title ?? "");
  const [draftContent, setDraftContent] = React.useState(
    selectedNote?.content ?? ""
  );
  const [draftJson, setDraftJson] = React.useState<Json | null>(
    selectedNote?.contentJson ?? null
  );
  const [draftSubjectId, setDraftSubjectId] = React.useState(
    selectedNote?.subjectId ?? ""
  );
  const [draftGoalId, setDraftGoalId] = React.useState(
    selectedNote?.goalId ?? ""
  );
  const [draftTagIds, setDraftTagIds] = React.useState<string[]>(
    selectedNote?.tagIds ?? []
  );

  const autosaveTimerRef = React.useRef<number | null>(null);

  const loadNoteIntoDraft = (note: NoteItem) => {
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    setSelectedId(note.id);
    setDraftTitle(note.title);
    setDraftContent(note.content);
    setDraftJson(note.contentJson);
    setDraftSubjectId(note.subjectId ?? "");
    setDraftGoalId(note.goalId ?? "");
    setDraftTagIds(note.tagIds ?? []);
    setSaveStatus("saved");
  };

  // Prevent accidental navigation loss while unsaved changes exist
  React.useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (saveStatus === "dirty" || saveStatus === "saving") {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [saveStatus]);

  const performSave = React.useCallback(
    async (payload: {
      id: string;
      title: string;
      content: string;
      contentJson: Json | null;
      subjectId: string;
      goalId: string;
      tagIds: string[];
    }) => {
      setSaveStatus("saving");
      const res = await saveNote({
        id: payload.id,
        title: payload.title.trim() || "Untitled Note",
        content: payload.content,
        contentJson: payload.contentJson,
        subjectId: payload.subjectId || null,
        goalId: payload.goalId || null,
        tagIds: payload.tagIds,
      });

      if (!res.success) {
        setSaveStatus("error");
        toast.error(res.error || "Autosave failed.");
        return false;
      }

      setSaveStatus("saved");
      setNotes((prev) =>
        prev.map((n) =>
          n.id === payload.id
            ? {
                ...n,
                title: payload.title.trim() || "Untitled Note",
                content: payload.content,
                contentJson: payload.contentJson,
                subjectId: payload.subjectId || null,
                goalId: payload.goalId || null,
                tagIds: payload.tagIds,
                updatedAt: res.data?.updatedAt || new Date().toISOString(),
              }
            : n
        )
      );
      return true;
    },
    []
  );

  const scheduleAutosave = (
    overrides: Partial<{
      title: string;
      content: string;
      contentJson: Json | null;
      subjectId: string;
      goalId: string;
      tagIds: string[];
    }>
  ) => {
    if (!selectedNote) return;
    const next = {
      id: selectedNote.id,
      title: overrides.title ?? draftTitle,
      content: overrides.content ?? draftContent,
      contentJson:
        overrides.contentJson !== undefined ? overrides.contentJson : draftJson,
      subjectId: overrides.subjectId ?? draftSubjectId,
      goalId: overrides.goalId ?? draftGoalId,
      tagIds: overrides.tagIds ?? draftTagIds,
    };

    setSaveStatus("dirty");
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
    }
    autosaveTimerRef.current = window.setTimeout(() => {
      void performSave(next);
    }, 900);
  };

  const handleManualSave = React.useCallback(async () => {
    if (!selectedNote) return;
    if (autosaveTimerRef.current) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    const ok = await performSave({
      id: selectedNote.id,
      title: draftTitle,
      content: draftContent,
      contentJson: draftJson,
      subjectId: draftSubjectId,
      goalId: draftGoalId,
      tagIds: draftTagIds,
    });
    if (ok) {
      toast.success("Note saved.");
    }
  }, [
    selectedNote,
    draftTitle,
    draftContent,
    draftJson,
    draftSubjectId,
    draftGoalId,
    draftTagIds,
    performSave,
  ]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        if (!selectedNote) return;
        e.preventDefault();
        void handleManualSave();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedNote, handleManualSave]);

  const handleCreateNote = async () => {
    setCreating(true);
    try {
      const res = await createNote({ title: "Untitled Note" });
      if (!res.success || !res.data) {
        toast.error(res.error || "Could not create note.");
        return;
      }
      const nowIso = new Date().toISOString();
      const created: NoteItem = {
        id: res.data.id,
        title: "Untitled Note",
        content: "",
        contentJson: { type: "doc", content: [] },
        subjectId: null,
        subjectName: null,
        subjectColor: null,
        goalId: null,
        goalTitle: null,
        tagIds: [],
        isPinned: false,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setNotes((prev) => [created, ...prev]);
      loadNoteIntoDraft(created);
      setViewMode("editor");
      toast.success("New note created.");
    } finally {
      setCreating(false);
    }
  };

  const handleTogglePin = async (note: NoteItem) => {
    const nextPinned = !note.isPinned;
    const res = await togglePinNote(note.id, nextPinned);
    if (res.success) {
      setNotes((prev) =>
        prev
          .map((n) => (n.id === note.id ? { ...n, isPinned: nextPinned } : n))
          .sort((a, b) => Number(b.isPinned) - Number(a.isPinned))
      );
      toast.success(nextPinned ? "Note pinned." : "Note unpinned.");
    } else {
      toast.error(res.error || "Could not update note.");
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    const res = await deleteNote(noteId);
    if (!res.success) {
      toast.error(res.error || "Could not delete note.");
      return;
    }
    const deletedSubjectId = res.data?.deletedSubjectId ?? null;
    if (deletedSubjectId) {
      setSubjects((prev) => prev.filter((s) => s.id !== deletedSubjectId));
      if (subjectFilter === deletedSubjectId) {
        setSubjectFilter("all");
      }
    }
    const remaining = notes.filter((n) => n.id !== noteId);
    setNotes(remaining);
    if (selectedId === noteId) {
      if (remaining[0]) loadNoteIntoDraft(remaining[0]);
      else {
        setSelectedId(null);
        setDraftSubjectId("");
      }
    }
    toast.success(
      res.message ||
        (deletedSubjectId
          ? "Note and its unused subject deleted."
          : "Note deleted.")
    );
  };

  const handleAddSubject = async () => {
    const name = newSubjectName.trim();
    if (!name) return;
    setCreatingSubject(true);
    try {
      const res = await createSubject(name, newSubjectColor);
      if (!res.success || !res.data) {
        toast.error(res.error || "Could not add subject.");
        return;
      }
      setSubjects((prev) => [...prev, res.data!]);
      setDraftSubjectId(res.data.id);
      scheduleAutosave({ subjectId: res.data.id });
      setNewSubjectName("");
      setShowNewSubject(false);
      toast.success(`Added subject "${res.data.name}".`);
    } finally {
      setCreatingSubject(false);
    }
  };

  const handleDeleteSubject = async (subjectId: string) => {
    const target = subjects.find((s) => s.id === subjectId);
    const res = await deleteSubject(subjectId);
    if (!res.success) {
      toast.error(res.error || "Could not delete subject.");
      return;
    }
    setSubjects((prev) => prev.filter((s) => s.id !== subjectId));
    setNotes((prev) =>
      prev.map((n) =>
        n.subjectId === subjectId
          ? { ...n, subjectId: null, subjectName: null, subjectColor: null }
          : n
      )
    );
    if (draftSubjectId === subjectId) {
      setDraftSubjectId("");
    }
    if (subjectFilter === subjectId) {
      setSubjectFilter("all");
    }
    toast.success(
      target ? `Deleted subject "${target.name}".` : "Subject deleted."
    );
  };

  const filteredNotes = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes.filter((n) => {
      if (subjectFilter !== "all" && n.subjectId !== subjectFilter) return false;
      if (!q) return true;
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
      );
    });
  }, [notes, search, subjectFilter]);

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
          badge="Notes"
          title="Study Notes"
          description="Rich-text notes powered by Tiptap with debounced autosave, tagging, subject organization, and goal linking."
          actions={
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant={viewMode === "saved" ? "secondary" : "outline"}
                size="sm"
                onClick={() =>
                  setViewMode((prev) => (prev === "saved" ? "editor" : "saved"))
                }
              >
                {viewMode === "saved" ? (
                  <>
                    <Pencil className="h-4 w-4" />
                    Back to Editor
                  </>
                ) : (
                  <>
                    <Eye className="h-4 w-4" />
                    View Saved Notes ({notes.length})
                  </>
                )}
              </Button>
              <Button
                size="sm"
                onClick={handleCreateNote}
                disabled={creating || !initialData.authenticated}
              >
                {creating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                New Note
              </Button>
            </div>
          }
        />
      </FadeIn>

      {viewMode === "saved" ? (
        <div className="space-y-4">
          <Card className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search saved notes..."
                className="h-9 pl-9 text-xs"
              />
            </div>

            <NotesDropdown
              ariaLabel="Filter saved notes by subject"
              value={subjectFilter}
              onChange={setSubjectFilter}
              className="min-w-[180px]"
              options={[
                { value: "all", label: "All Subjects" },
                ...subjects.map((s) => ({
                  value: s.id,
                  label: s.name,
                  dotColor: s.color,
                })),
              ]}
            />
          </Card>

          {filteredNotes.length === 0 ? (
            <EmptyState
              icon={FileText}
              title="No saved notes found"
              description={
                notes.length === 0
                  ? "Create and save a note to see it listed here."
                  : "No saved notes match your current search or subject filter."
              }
              action={
                initialData.authenticated ? (
                  <Button size="sm" onClick={handleCreateNote}>
                    <Plus className="h-4 w-4" />
                    New Note
                  </Button>
                ) : null
              }
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredNotes.map((note) => {
                const subject = subjects.find((s) => s.id === note.subjectId);
                return (
                  <Card
                    key={note.id}
                    className="flex flex-col justify-between gap-4 p-4 transition-colors hover:border-primary/50"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-foreground line-clamp-1">
                          {note.title || "Untitled Note"}
                        </h3>
                        {note.isPinned ? (
                          <Pin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                        ) : null}
                      </div>

                      {subject ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: subject.color }}
                          />
                          {subject.name}
                        </span>
                      ) : null}

                      <p className="min-h-[3.5rem] whitespace-pre-wrap text-xs leading-relaxed text-muted-foreground line-clamp-4">
                        {note.content?.trim() || "No content yet."}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-3">
                      <span className="font-mono text-[10px] text-muted-foreground">
                        Updated{" "}
                        {new Date(note.updatedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 px-2.5 text-[11px]"
                          onClick={() => setViewingNote(note)}
                        >
                          <Eye className="h-3 w-3" />
                          View
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          className="h-7 px-2.5 text-[11px]"
                          onClick={() => {
                            loadNoteIntoDraft(note);
                            setViewMode("editor");
                          }}
                        >
                          <Pencil className="h-3 w-3" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
        {/* Notes Sidebar */}
        <Card className="flex flex-col p-4 lg:col-span-4 xl:col-span-3 space-y-3 h-fit">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="h-9 pl-9 text-xs"
            />
          </div>

          <NotesDropdown
            ariaLabel="Filter notes by subject"
            value={subjectFilter}
            onChange={setSubjectFilter}
            className="w-full"
            options={[
              { value: "all", label: "All Subjects" },
              ...subjects.map((s) => ({
                value: s.id,
                label: s.name,
                dotColor: s.color,
              })),
            ]}
          />

          <div className="space-y-1.5 max-h-[520px] overflow-y-auto pr-0.5">
            {filteredNotes.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border bg-muted/30 px-3 py-8 text-center text-xs text-muted-foreground">
                No notes yet. Create one to start writing.
              </p>
            ) : (
              filteredNotes.map((note) => {
                const active = note.id === selectedId;
                return (
                  <button
                    key={note.id}
                    type="button"
                    onClick={() => loadNoteIntoDraft(note)}
                    className={cn(
                      "w-full rounded-xl border p-3 text-left transition-colors cursor-pointer",
                      active
                        ? "border-primary bg-primary-soft/50"
                        : "border-transparent bg-background/60 hover:border-border hover:bg-muted/50"
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {note.title || "Untitled Note"}
                      </p>
                      {note.isPinned ? (
                        <Pin className="h-3.5 w-3.5 shrink-0 text-primary" />
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-1">
                      {note.content || "Empty note"}
                    </p>
                    <p className="mt-1.5 font-mono text-[10px] text-muted-foreground">
                      {new Date(note.updatedAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </Card>

        {/* Rich-Text Editor Workspace */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-4">
          {!selectedNote ? (
            <EmptyState
              icon={BookOpen}
              title="Select or create a note"
              description="Write lecture summaries, checklists, code snippets, and revision outlines with automatic cloud saving."
              action={
                initialData.authenticated ? (
                  <Button size="sm" onClick={handleCreateNote}>
                    <Plus className="h-4 w-4" />
                    Create First Note
                  </Button>
                ) : null
              }
            />
          ) : (
            <>
              <Card className="p-4 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <Input
                    value={draftTitle}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftTitle(val);
                      scheduleAutosave({ title: val });
                    }}
                    placeholder="Note title..."
                    className="h-11 border-transparent bg-transparent px-0 font-display text-xl font-bold shadow-none focus-visible:ring-0 focus-visible:border-border"
                  />

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setViewingNote({
                          ...selectedNote,
                          title: draftTitle.trim() || "Untitled Note",
                          content: draftContent,
                          contentJson: draftJson,
                          subjectId: draftSubjectId || null,
                        })
                      }
                      className="h-8 gap-1.5 px-3 text-xs"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => void handleManualSave()}
                      disabled={saveStatus === "saving"}
                      className="h-8 gap-1.5 px-3 text-xs"
                    >
                      {saveStatus === "saving" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      {saveStatus === "saving" ? "Saving..." : "Save Note"}
                    </Button>

                    <Badge
                      variant={
                        saveStatus === "saved"
                          ? "success"
                          : saveStatus === "error"
                            ? "destructive"
                            : "muted"
                      }
                      className="gap-1 text-[11px]"
                    >
                      {saveStatus === "saving" ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : saveStatus === "saved" ? (
                        <Check className="h-3 w-3" />
                      ) : null}
                      {saveStatus === "saved"
                        ? "Saved"
                        : saveStatus === "saving"
                          ? "Saving..."
                          : saveStatus === "dirty"
                            ? "Unsaved"
                            : "Save error"}
                    </Badge>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleTogglePin(selectedNote)}
                      aria-label={selectedNote.isPinned ? "Unpin note" : "Pin note"}
                    >
                      {selectedNote.isPinned ? (
                        <PinOff className="h-4 w-4 text-primary" />
                      ) : (
                        <Pin className="h-4 w-4" />
                      )}
                    </Button>

                    <ConfirmDialog
                      title="Delete this note?"
                      description="This permanently removes the note from your account. If its subject is not used anywhere else, that subject will also be deleted."
                      confirmLabel="Delete"
                      variant="destructive"
                      onConfirm={() => handleDeleteNote(selectedNote.id)}
                      trigger={
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                          aria-label="Delete note"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      }
                    />
                  </div>
                </div>

                {/* Metadata: Subject */}
                <div className="space-y-2.5 border-t border-border/60 pt-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <NotesDropdown
                      ariaLabel="Assign subject"
                      value={draftSubjectId}
                      onChange={(val) => {
                        setDraftSubjectId(val);
                        scheduleAutosave({ subjectId: val });
                      }}
                      className="min-w-[180px]"
                      leadingIcon={
                        <BookOpen
                          className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                      }
                      options={[
                        { value: "", label: "Select subject" },
                        ...subjects.map((s) => ({
                          value: s.id,
                          label: s.name,
                          dotColor: s.color,
                        })),
                      ]}
                    />

                    <button
                      type="button"
                      onClick={() => setShowNewSubject((prev) => !prev)}
                      className="inline-flex h-9 items-center gap-1 rounded-lg border border-dashed border-border px-3 text-xs font-medium text-primary transition-colors hover:border-primary/50 hover:bg-primary-soft/60 cursor-pointer"
                    >
                      {showNewSubject ? (
                        "Cancel"
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5" />
                          Add Subject
                        </>
                      )}
                    </button>

                    {draftSubjectId ? (
                      <ConfirmDialog
                        title="Delete this subject?"
                        description="This removes the subject from your list. Existing notes linked to it will be kept without a subject."
                        confirmLabel="Delete Subject"
                        variant="destructive"
                        onConfirm={() => handleDeleteSubject(draftSubjectId)}
                        trigger={
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="h-9 w-9 text-destructive hover:bg-destructive-soft hover:text-destructive"
                            aria-label="Delete selected subject"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        }
                      />
                    ) : null}
                  </div>

                  {showNewSubject ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 p-3">
                      <Input
                        value={newSubjectName}
                        onChange={(e) => setNewSubjectName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            void handleAddSubject();
                          }
                        }}
                        placeholder="Subject name (e.g. Physics)"
                        className="h-9 min-w-[180px] flex-1 text-xs"
                      />
                      <div className="flex items-center gap-1">
                        {SUBJECT_COLORS.map((color) => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => setNewSubjectColor(color)}
                            className={cn(
                              "h-6 w-6 rounded-full cursor-pointer",
                              newSubjectColor === color &&
                                "ring-2 ring-foreground ring-offset-1"
                            )}
                            style={{ backgroundColor: color }}
                            aria-label={`Select color ${color}`}
                          />
                        ))}
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        disabled={creatingSubject || !newSubjectName.trim()}
                        onClick={() => void handleAddSubject()}
                      >
                        {creatingSubject ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          "Add"
                        )}
                      </Button>
                    </div>
                  ) : null}
                </div>
              </Card>

              <TiptapEditor
                key={selectedNote.id}
                contentJson={draftJson}
                fallbackText={draftContent}
                onChange={({ json, plainText }) => {
                  setDraftJson(json);
                  setDraftContent(plainText);
                  scheduleAutosave({ contentJson: json, content: plainText });
                }}
              />
            </>
          )}
        </div>
      </div>
      )}

      {/* Read-only Saved Note Viewer Modal */}
      <Dialog
        open={Boolean(viewingNote)}
        onOpenChange={(open) => {
          if (!open) setViewingNote(null);
        }}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              {viewingNote?.title || "Untitled Note"}
            </DialogTitle>
            <DialogDescription className="flex flex-wrap items-center gap-2 pt-1">
              {(() => {
                const sub = viewingNote?.subjectId
                  ? subjects.find((s) => s.id === viewingNote.subjectId)
                  : null;
                return sub ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/50 px-2.5 py-0.5 text-[11px] font-medium text-foreground">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: sub.color }}
                    />
                    {sub.name}
                  </span>
                ) : null;
              })()}
              {viewingNote ? (
                <span className="font-mono text-[11px] text-muted-foreground">
                  Last saved{" "}
                  {new Date(viewingNote.updatedAt).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </span>
              ) : null}
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[55vh] overflow-y-auto rounded-xl border border-border bg-background/60 p-4">
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">
              {viewingNote?.content?.trim() || "This note has no content yet."}
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setViewingNote(null)}
            >
              Close
            </Button>
            {viewingNote ? (
              <Button
                type="button"
                onClick={() => {
                  loadNoteIntoDraft(viewingNote);
                  setViewMode("editor");
                  setViewingNote(null);
                }}
              >
                <Pencil className="h-4 w-4" />
                Edit Note
              </Button>
            ) : null}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
