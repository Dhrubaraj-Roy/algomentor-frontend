import { describe, it, expect } from "vitest";
import { loginSchema, signupSchema, otpSchema } from "@/schemas/auth";
import { createProblemSchema } from "@/schemas/problem";

describe("authSchema", () => {
  describe("loginSchema", () => {
    it("accepts valid email and password and trims whitespace", () => {
      const result = loginSchema.safeParse({
        email: "  alice@example.com  ",
        password: "secret",
      });

      expect(result.success).toBe(true);
      expect(result.data).toEqual({
        email: "alice@example.com",
        password: "secret",
      });
    });

    it("rejects invalid email and empty password", () => {
      const result = loginSchema.safeParse({
        email: "not-an-email",
        password: "",
      });

      expect(result.success).toBe(false);
      const fieldErrors = result.error.flatten().fieldErrors;
      expect(fieldErrors.email).toContain("Please enter a valid email address");
      expect(fieldErrors.password).toContain("Password is required");
    });
  });

  describe("signupSchema", () => {
    it("accepts valid user details with a strong password", () => {
      const result = signupSchema.safeParse({
        firstName: "  Dhruba ",
        email: "dhruba@example.com",
        password: "Password1!",
      });

      expect(result.success).toBe(true);
      expect(result.data.firstName).toBe("Dhruba");
    });

    it("rejects weak passwords missing required character classes", () => {
      const result = signupSchema.safeParse({
        firstName: "Dhruba",
        email: "dhruba@example.com",
        password: "weak",
      });

      expect(result.success).toBe(false);
      const passwordErrors = result.error.flatten().fieldErrors.password;
      expect(passwordErrors).toEqual(
        expect.arrayContaining([
          "Password must be at least 8 characters long",
          "Password must contain at least one uppercase letter",
          "Password must contain at least one number",
          "Password must contain at least one special character (!@#$%^&*)",
        ])
      );
    });
  });

  describe("otpSchema", () => {
    it("accepts a valid 6-digit OTP and trims whitespace", () => {
      const result = otpSchema.safeParse({ otp: " 482910 " });
      expect(result.success).toBe(true);
      expect(result.data.otp).toBe("482910");
    });

    it("rejects empty or non-6-digit OTPs", () => {
      const empty = otpSchema.safeParse({ otp: "" });
      expect(empty.success).toBe(false);
      expect(empty.error.flatten().fieldErrors.otp).toContain("Verification code is required");

      const invalid = otpSchema.safeParse({ otp: "12ab56" });
      expect(invalid.success).toBe(false);
      expect(invalid.error.flatten().fieldErrors.otp).toContain(
        "Please enter a valid 6-digit verification code"
      );
    });
  });
});

describe("problemSchema", () => {
  const validProblem = {
    title: "Two Sum",
    description: "Find two numbers that add up to the target value.",
    difficulty: "easy",
    tags: "array, hash-table",
    visibleTestCases: [
      { input: "2 7 11 15\n9", output: "0 1", explanation: "2 + 7 = 9" },
      { input: "3 2 4\n6", output: "1 2" },
    ],
    hiddenTestCases: [
      { input: "3 3\n6", output: "0 1" },
      { input: "1 5 3\n8", output: "1 2" },
    ],
    pythonRefCode: "def two_sum(nums, target):\n    pass",
    pythonStartCode: "",
    cppRefCode: "",
    cppStartCode: "",
  };

  it("accepts a valid problem payload with Python reference code", () => {
    const result = createProblemSchema.safeParse(validProblem);
    expect(result.success).toBe(true);
  });

  it("accepts a valid problem payload with only C++ reference code", () => {
    const result = createProblemSchema.safeParse({
      ...validProblem,
      pythonRefCode: "   ",
      cppRefCode: "int main() { return 0; }",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing reference solutions in both languages", () => {
    const result = createProblemSchema.safeParse({
      ...validProblem,
      pythonRefCode: "",
      cppRefCode: "",
    });

    expect(result.success).toBe(false);
    expect(result.error.flatten().fieldErrors.pythonRefCode).toContain(
      "At least one reference solution (Python or C++) is required."
    );
  });

  it("requires at least 2 visible and 2 hidden test cases", () => {
    const result = createProblemSchema.safeParse({
      ...validProblem,
      visibleTestCases: [{ input: "1", output: "1" }],
      hiddenTestCases: [{ input: "2", output: "2" }],
    });

    expect(result.success).toBe(false);
    const fieldErrors = result.error.flatten().fieldErrors;
    expect(fieldErrors.visibleTestCases).toContain("At least 2 visible test cases are required");
    expect(fieldErrors.hiddenTestCases).toContain("At least 2 hidden test cases are required");
  });
});
