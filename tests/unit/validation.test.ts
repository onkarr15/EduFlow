import { describe, expect, it } from "vitest";
import { loginSchema, signupSchema } from "@/lib/validations/auth";
import { taskFormSchema } from "@/lib/validations/planner";

describe("Validation schemas", () => {
  it("validates signup password match", () => {
    const mismatch = signupSchema.safeParse({
      fullName: "Alex Rivera",
      email: "alex@university.edu",
      password: "Password123!",
      confirmPassword: "DifferentPassword!",
    });
    expect(mismatch.success).toBe(false);

    const valid = signupSchema.safeParse({
      fullName: "Alex Rivera",
      username: "alex_studies",
      email: "alex@university.edu",
      password: "Password123!",
      confirmPassword: "Password123!",
    });
    expect(valid.success).toBe(true);
  });

  it("rejects invalid login email", () => {
    expect(
      loginSchema.safeParse({ email: "not-an-email", password: "secret" }).success
    ).toBe(false);
  });

  it("validates planner task constraints", () => {
    expect(
      taskFormSchema.safeParse({ title: "Read Chapter 2", estimatedMinutes: 45 })
        .success
    ).toBe(true);
    expect(
      taskFormSchema.safeParse({ title: "X", estimatedMinutes: 1 }).success
    ).toBe(false);
  });
});
