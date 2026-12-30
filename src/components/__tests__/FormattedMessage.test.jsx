import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import FormattedMessage from "@/components/FormattedMessage";

describe("FormattedMessage markdown and KaTeX rendering", () => {
  it("renders inline and block KaTeX math instead of raw dollar signs", () => {
    const { container } = render(
      <FormattedMessage text={"Optimal complexity is $O(N \\log N)$ time and $O(N)$ space."} />
    );

    expect(container.querySelectorAll(".katex").length).toBeGreaterThanOrEqual(2);
    expect(container.textContent).not.toContain("$O(N");
  });

  it("renders GFM tables, italics, links, and unclosed streaming code fences", () => {
    const markdown = [
      "Here is *italicized* guidance and [Two Pointers](https://cp-algorithms.com).",
      "",
      "| Approach | Time |",
      "| --- | --- |",
      "| Hash Map | $O(N)$ |",
      "",
      "```cpp",
      "int x = 42;",
    ].join("\n");

    const { container } = render(<FormattedMessage text={markdown} />);

    expect(screen.getByText("italicized").tagName).toBe("EM");
    const link = screen.getByRole("link", { name: "Two Pointers" });
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(container.querySelector("table")).toBeInTheDocument();
    expect(screen.getByText("CPP")).toBeInTheDocument();
    expect(screen.getByText("int x = 42;")).toBeInTheDocument();
  });
});
