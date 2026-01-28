import { describe, it, expect } from "vitest";
import { stripQuotes } from "./strip-quotes.js";

describe("stripQuotes", () => {
  it("removes gmail quote div", () => {
    const html = `<div>Hello<div class="gmail_quote">On ... wrote: ...</div></div>`;
    // Outer div is preserved - it's legitimate HTML structure, not the quote
    expect(stripQuotes(html)).toBe("<div>Hello</div>");
  });
});
