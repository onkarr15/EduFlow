import { render, screen } from "@testing-library/react";
import { BookOpen } from "lucide-react";
import { describe, expect, it } from "vitest";
import { AuthFeedback } from "@/components/auth/auth-feedback";
import { EmptyState } from "@/components/ui/empty-state";

describe("Core UI feedback components", () => {
  it("renders error feedback with alert role", () => {
    render(<AuthFeedback variant="error" message="Invalid credentials." />);
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid credentials.");
  });

  it("renders empty state title and description", () => {
    render(
      <EmptyState
        icon={BookOpen}
        title="No notes yet"
        description="Create your first study note."
      />
    );
    expect(screen.getByText("No notes yet")).toBeInTheDocument();
    expect(screen.getByText("Create your first study note.")).toBeInTheDocument();
  });
});
