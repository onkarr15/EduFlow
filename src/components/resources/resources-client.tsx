"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bookmark,
  Check,
  ChevronDown,
  Download,
  ExternalLink,
  FileText,
  FolderPlus,
  Grid2x2,
  Link2,
  List,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { createSubject } from "@/actions/planner";
import {
  createResource,
  createResourceFolder,
  deleteResource,
  getSignedResourceUrl,
  toggleBookmarkResource,
} from "@/actions/resources";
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
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { createClient } from "@/lib/supabase/client";
import {
  ALLOWED_RESOURCE_MIME_TYPES,
  MAX_RESOURCE_FILE_BYTES,
} from "@/lib/validations/notes-resources";
import { cn } from "@/lib/utils";
import type { ResourceType } from "@/types/database";
import type {
  ResourceItem,
  ResourcesPageData,
} from "@/types/notes-resources";

interface ResourceDropdownOption {
  value: string;
  label: string;
  dotColor?: string;
}

function ResourceDropdown({
  id,
  ariaLabel,
  value,
  onChange,
  options,
  compact = false,
  align = "left",
}: {
  id?: string;
  ariaLabel?: string;
  value: string;
  onChange: (value: string) => void;
  options: ResourceDropdownOption[];
  compact?: boolean;
  align?: "left" | "right";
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
    <div
      ref={containerRef}
      className={cn("relative", compact ? "w-auto" : "w-full")}
    >
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "inline-flex items-center justify-between gap-2 whitespace-nowrap rounded-lg border bg-card px-3 font-medium text-foreground shadow-xs transition-colors hover:border-border hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer",
          compact ? "h-9 text-xs" : "h-10 w-full text-sm",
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
            "shrink-0 text-muted-foreground transition-transform duration-150",
            compact ? "h-3.5 w-3.5" : "h-4 w-4",
            open && "rotate-180 text-primary"
          )}
          aria-hidden="true"
        />
      </button>

      {open ? (
        <div
          role="listbox"
          className={cn(
            "absolute top-[calc(100%+6px)] z-50 max-h-60 min-w-[180px] overflow-y-auto rounded-xl border border-border bg-popover p-1.5 shadow-lg",
            align === "right" ? "right-0" : "left-0",
            !compact && "right-0"
          )}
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
                  "flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left transition-colors cursor-pointer",
                  compact ? "text-xs" : "text-sm",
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

function getTypeIcon(type: ResourceType) {
  switch (type) {
    case "video":
      return Video;
    case "link":
      return Link2;
    default:
      return FileText;
  }
}

function getYouTubeEmbedUrl(url: string | null): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.hostname.includes("youtu.be")) {
      const id = parsed.pathname.slice(1);
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      const id = parsed.searchParams.get("v");
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

function formatBytes(bytes: number | null): string | null {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

interface ResourcesClientProps {
  initialData: ResourcesPageData;
}

export function ResourcesClient({ initialData }: ResourcesClientProps) {
  const [resources, setResources] = React.useState<ResourceItem[]>(
    initialData.resources
  );
  const [folders, setFolders] = React.useState(initialData.folders);
  const [subjects, setSubjects] = React.useState(initialData.subjects);
  const [showNewSubject, setShowNewSubject] = React.useState(false);
  const [newSubjectName, setNewSubjectName] = React.useState("");
  const [newSubjectColor, setNewSubjectColor] = React.useState(
    SUBJECT_COLORS[0]
  );
  const [creatingSubject, setCreatingSubject] = React.useState(false);
  const [view, setView] = React.useState<"grid" | "list">("grid");
  const [search, setSearch] = React.useState("");
  const [subjectFilter, setSubjectFilter] = React.useState("all");
  const [folderFilter, setFolderFilter] = React.useState("all");

  // Modals
  const [uploadOpen, setUploadOpen] = React.useState(false);
  const [previewItem, setPreviewItem] = React.useState<{
    resource: ResourceItem;
    signedUrl?: string;
  } | null>(null);

  // Add resource form state
  const [title, setTitle] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [resourceType, setResourceType] = React.useState<ResourceType>("link");
  const [url, setUrl] = React.useState("");
  const [subjectId, setSubjectId] = React.useState("");
  const [folderId, setFolderId] = React.useState("");
  const [tagsInput, setTagsInput] = React.useState("");
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);

  // New folder inline
  const [newFolderName, setNewFolderName] = React.useState("");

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
      setSubjectId(res.data.id);
      setNewSubjectName("");
      setShowNewSubject(false);
      toast.success(`Added subject "${res.data.name}".`);
    } finally {
      setCreatingSubject(false);
    }
  };

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setResourceType("link");
    setUrl("");
    setSubjectId("");
    setFolderId("");
    setTagsInput("");
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setUploadProgress(0);
    setShowNewSubject(false);
    setNewSubjectName("");
  };

  const handleCreateFolder = async () => {
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    const res = await createResourceFolder(trimmed);
    if (res.success && res.data) {
      setFolders((prev) => [
        ...prev,
        { id: res.data!.id, name: res.data!.name, parentId: null },
      ]);
      setNewFolderName("");
      toast.success(`Folder "${res.data.name}" created.`);
    } else {
      toast.error(res.error || "Could not create folder.");
    }
  };

  const handleSubmitResource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setUploading(true);
    setUploadProgress(15);

    try {
      let storagePath = "";
      let fileSizeBytes: number | null = null;
      let mimeType: string | null = null;

      if (selectedFile) {
        if (!initialData.userId) {
          toast.error("Please sign in to upload files.");
          return;
        }
        if (
          !ALLOWED_RESOURCE_MIME_TYPES.includes(
            selectedFile.type as (typeof ALLOWED_RESOURCE_MIME_TYPES)[number]
          )
        ) {
          toast.error("Unsupported file type. Upload PDF, Office docs, text, or images.");
          return;
        }
        if (selectedFile.size > MAX_RESOURCE_FILE_BYTES) {
          toast.error("File exceeds the 15 MB limit.");
          return;
        }

        const safeName = selectedFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        storagePath = `${initialData.userId}/${Date.now()}_${safeName}`;
        setUploadProgress(45);

        const supabase = createClient();
        const { error: uploadError } = await supabase.storage
          .from("resource-attachments")
          .upload(storagePath, selectedFile, {
            contentType: selectedFile.type,
            upsert: false,
          });

        if (uploadError) {
          toast.error("Upload failed. Ensure the storage bucket migration has run.");
          return;
        }

        fileSizeBytes = selectedFile.size;
        mimeType = selectedFile.type;
        setUploadProgress(80);
      }

      const tags = tagsInput
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 15);

      const res = await createResource({
        title: title.trim(),
        description: description.trim(),
        resourceType: selectedFile
          ? selectedFile.type === "application/pdf"
            ? "pdf"
            : selectedFile.type.startsWith("image/")
              ? "image"
              : "document"
          : resourceType,
        subjectId: subjectId || null,
        folderId: folderId || null,
        url: selectedFile ? "" : url.trim(),
        storagePath,
        fileSizeBytes,
        mimeType,
        tags,
      });

      if (!res.success) {
        toast.error(res.error || "Could not save resource.");
        return;
      }

      setUploadProgress(100);
      toast.success("Resource added!");
      resetForm();
      setUploadOpen(false);
      window.location.reload();
    } finally {
      setUploading(false);
    }
  };

  const handleOpenResource = async (resource: ResourceItem) => {
    if (resource.storagePath) {
      const res = await getSignedResourceUrl(resource.id);
      if (!res.success || !res.data?.signedUrl) {
        toast.error(res.error || "Could not load protected file.");
        return;
      }
      setPreviewItem({ resource, signedUrl: res.data.signedUrl });
      return;
    }

    if (getYouTubeEmbedUrl(resource.url)) {
      setPreviewItem({ resource });
      return;
    }

    if (resource.url) {
      window.open(resource.url, "_blank", "noopener,noreferrer");
    }
  };

  const handleToggleBookmark = async (resource: ResourceItem) => {
    const next = !resource.isBookmarked;
    const res = await toggleBookmarkResource(resource.id, next);
    if (res.success) {
      setResources((prev) =>
        prev.map((r) => (r.id === resource.id ? { ...r, isBookmarked: next } : r))
      );
    }
  };

  const handleDelete = async (resourceId: string) => {
    const res = await deleteResource(resourceId);
    if (res.success) {
      setResources((prev) => prev.filter((r) => r.id !== resourceId));
      toast.success("Resource deleted.");
    } else {
      toast.error(res.error || "Could not delete resource.");
    }
  };

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((r) => {
      if (subjectFilter !== "all" && r.subjectId !== subjectFilter) return false;
      if (folderFilter !== "all" && r.folderId !== folderFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        (r.description || "").toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [resources, search, subjectFilter, folderFilter]);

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
          badge="Resources"
          title="Resource Library"
          description="Store PDFs, documents, links, and YouTube lectures organized into folders with protected signed-URL downloads."
          actions={
            <Button
              size="sm"
              disabled={!initialData.authenticated}
              onClick={() => setUploadOpen(true)}
            >
              <Plus className="h-4 w-4" />
              Add Resource
            </Button>
          }
        />
      </FadeIn>

      {/* Filters & Folder Bar */}
      <Card className="p-3.5 space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search resources or tags..."
              className="h-9 pl-9 text-xs sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <ResourceDropdown
              ariaLabel="Filter by subject"
              compact
              value={subjectFilter}
              onChange={setSubjectFilter}
              options={[
                { value: "all", label: "All Subjects" },
                ...subjects.map((s) => ({
                  value: s.id,
                  label: s.name,
                  dotColor: s.color,
                })),
              ]}
            />

            <ResourceDropdown
              ariaLabel="Filter by folder"
              compact
              align="right"
              value={folderFilter}
              onChange={setFolderFilter}
              options={[
                { value: "all", label: "All Folders" },
                ...folders.map((f) => ({
                  value: f.id,
                  label: f.name,
                })),
              ]}
            />

            <div className="inline-flex items-center rounded-lg border border-border bg-background p-0.5">
              <button
                type="button"
                onClick={() => setView("grid")}
                className={cn(
                  "rounded-md p-1.5 cursor-pointer",
                  view === "grid"
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground"
                )}
                aria-label="Grid view"
              >
                <Grid2x2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setView("list")}
                className={cn(
                  "rounded-md p-1.5 cursor-pointer",
                  view === "list"
                    ? "bg-primary-soft text-primary"
                    : "text-muted-foreground"
                )}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Inline Folder Creator */}
        {initialData.authenticated ? (
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
            <Input
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="New folder name..."
              className="h-8 w-48 text-xs"
            />
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              onClick={handleCreateFolder}
            >
              <FolderPlus className="h-3.5 w-3.5" />
              Create Folder
            </Button>
          </div>
        ) : null}
      </Card>

      {/* Resource Grid / List */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No resources found"
          description="Upload PDFs, lecture slides, or save useful study links and YouTube videos."
          action={
            initialData.authenticated ? (
              <Button size="sm" onClick={() => setUploadOpen(true)}>
                <Upload className="h-4 w-4" />
                Add First Resource
              </Button>
            ) : null
          }
        />
      ) : (
        <div
          className={cn(
            view === "grid"
              ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
              : "space-y-2.5"
          )}
        >
          {filtered.map((resource) => {
            const Icon = getTypeIcon(resource.resourceType);
            const sizeLabel = formatBytes(resource.fileSizeBytes);
            return (
              <Card
                key={resource.id}
                className={cn(
                  "p-4 transition-all hover:border-primary/30 hover:shadow-sm",
                  view === "list" &&
                    "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                )}
              >
                <div className="space-y-2 min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-foreground truncate">
                          {resource.title}
                        </h3>
                        <p className="text-[11px] text-muted-foreground capitalize">
                          {resource.resourceType}
                          {sizeLabel ? ` · ${sizeLabel}` : ""}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleBookmark(resource)}
                      className="text-muted-foreground hover:text-primary cursor-pointer"
                      aria-label="Toggle bookmark"
                    >
                      <Bookmark
                        className={cn(
                          "h-4 w-4",
                          resource.isBookmarked && "fill-primary text-primary"
                        )}
                      />
                    </button>
                  </div>

                  {resource.description ? (
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {resource.description}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap items-center gap-1.5">
                    {resource.subjectName ? (
                      <Badge variant="default" className="text-[10px]">
                        {resource.subjectName}
                      </Badge>
                    ) : null}
                    {resource.folderName ? (
                      <Badge variant="muted" className="text-[10px]">
                        {resource.folderName}
                      </Badge>
                    ) : null}
                    {resource.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-[10px]">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div
                  className={cn(
                    "flex items-center gap-1.5 shrink-0",
                    view === "grid" && "mt-4 border-t border-border pt-3 justify-between"
                  )}
                >
                  <Button
                    variant="soft"
                    size="sm"
                    onClick={() => handleOpenResource(resource)}
                  >
                    {resource.storagePath ? (
                      <Download className="h-3.5 w-3.5" />
                    ) : (
                      <ExternalLink className="h-3.5 w-3.5" />
                    )}
                    Open
                  </Button>

                  <ConfirmDialog
                    title="Delete resource?"
                    description="If this resource has an uploaded file, it will also be removed from private storage."
                    confirmLabel="Delete"
                    variant="destructive"
                    onConfirm={() => handleDelete(resource.id)}
                    trigger={
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive hover:bg-destructive-soft hover:text-destructive"
                        aria-label={`Delete ${resource.title}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    }
                  />
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Upload / Add Resource Modal */}
      <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Add Study Resource</DialogTitle>
            <DialogDescription>
              Upload a PDF/document (max 15 MB) to private storage or save a
              website / YouTube link.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitResource} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="res-title">Title</Label>
              <Input
                id="res-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Calculus Formula Sheet"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="res-desc">Description</Label>
              <Input
                id="res-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary..."
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="res-type">Type</Label>
              <ResourceDropdown
                id="res-type"
                value={resourceType}
                onChange={(v) => setResourceType(v as ResourceType)}
                options={[
                  { value: "link", label: "Website Link" },
                  { value: "video", label: "YouTube Video" },
                  { value: "pdf", label: "PDF Upload" },
                  { value: "document", label: "Document Upload" },
                ]}
              />
            </div>

            {resourceType === "link" || resourceType === "video" ? (
              <div className="space-y-1.5">
                <Label htmlFor="res-url">URL</Label>
                <Input
                  id="res-url"
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  required
                />
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="res-file">Select file (max 15 MB)</Label>
                <input
                  ref={fileInputRef}
                  id="res-file"
                  type="file"
                  accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,.jpg,.jpeg,.png,.webp"
                  onChange={(e) =>
                    setSelectedFile(e.target.files?.[0] ?? null)
                  }
                  className="sr-only"
                  required={!selectedFile}
                />
                <div className="flex h-11 w-full items-center justify-between gap-3 rounded-lg border border-input bg-card px-3 shadow-xs transition-colors hover:border-border">
                  {selectedFile ? (
                    <>
                      <div className="flex min-w-0 items-center gap-2">
                        <FileText
                          className="h-4 w-4 shrink-0 text-primary"
                          aria-hidden="true"
                        />
                        <span className="truncate text-sm font-medium text-foreground">
                          {selectedFile.name}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-muted-foreground">
                          {selectedFile.size < 1024 * 1024
                            ? `${Math.max(1, Math.round(selectedFile.size / 1024))} KB`
                            : `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="shrink-0 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
                      >
                        Choose File
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="truncate text-sm text-muted-foreground">
                        No file chosen
                      </span>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-border bg-secondary px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
                      >
                        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                        Choose File
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="res-subject">Subject</Label>
                  <button
                    type="button"
                    onClick={() => setShowNewSubject((prev) => !prev)}
                    className="inline-flex items-center gap-0.5 text-[11px] font-medium text-primary hover:underline cursor-pointer"
                  >
                    {showNewSubject ? (
                      "Cancel"
                    ) : (
                      <>
                        <Plus className="h-3 w-3" />
                        New subject
                      </>
                    )}
                  </button>
                </div>
                <ResourceDropdown
                  id="res-subject"
                  value={subjectId}
                  onChange={setSubjectId}
                  options={[
                    { value: "", label: "No subject" },
                    ...subjects.map((s) => ({
                      value: s.id,
                      label: s.name,
                      dotColor: s.color,
                    })),
                  ]}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="res-tags">Tags (comma separated)</Label>
                <Input
                  id="res-tags"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="midterm, chapter4"
                />
              </div>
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
                  className="h-9 min-w-[160px] flex-1 text-xs"
                />
                <div className="flex items-center gap-2">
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

            {uploading ? (
              <div className="space-y-1.5">
                <Progress value={uploadProgress} indicatorClassName="bg-accent" />
                <p className="text-[11px] text-muted-foreground">
                  Uploading securely to private storage...
                </p>
              </div>
            ) : null}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setUploadOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={uploading}>
                {uploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Resource"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Protected File / YouTube Preview Modal */}
      <Dialog
        open={Boolean(previewItem)}
        onOpenChange={(open) => {
          if (!open) setPreviewItem(null);
        }}
      >
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{previewItem?.resource.title}</DialogTitle>
            <DialogDescription>
              {previewItem?.resource.description || "Resource preview"}
            </DialogDescription>
          </DialogHeader>

          {previewItem?.signedUrl ? (
            previewItem.resource.mimeType?.startsWith("image/") ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewItem.signedUrl}
                alt={previewItem.resource.title}
                className="max-h-[65vh] w-full rounded-xl object-contain bg-muted"
              />
            ) : previewItem.resource.mimeType === "application/pdf" ? (
              <iframe
                src={previewItem.signedUrl}
                title={previewItem.resource.title}
                className="h-[65vh] w-full rounded-xl border border-border"
              />
            ) : (
              <div className="rounded-xl border border-dashed border-border p-8 text-center">
                <Button asChild>
                  <a
                    href={previewItem.signedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Download className="h-4 w-4" />
                    Download Protected File
                  </a>
                </Button>
              </div>
            )
          ) : previewItem ? (
            (() => {
              const embed = getYouTubeEmbedUrl(previewItem.resource.url);
              return embed ? (
                <div className="aspect-video w-full overflow-hidden rounded-xl border border-border">
                  <iframe
                    src={embed}
                    title={previewItem.resource.title}
                    className="h-full w-full"
                    allowFullScreen
                  />
                </div>
              ) : null;
            })()
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
