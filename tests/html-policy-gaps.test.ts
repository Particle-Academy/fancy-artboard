// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { sanitizeHtmlWithReport } from "../src/html/policy";

const clean = (html: string) => sanitizeHtmlWithReport(html).html;

/** SVG tag names keep their own case, so a check written in upper case misses them. */
describe("blocked elements inside SVG", () => {
  it.each(["script", "style", "iframe", "foreignObject"])("removes <svg><%s>", (tag) => {
    const { html, removed } = sanitizeHtmlWithReport(`<svg><rect></rect><${tag}>x</${tag}></svg>`);
    expect(html.toLowerCase()).not.toContain(`<${tag.toLowerCase()}`);
    expect(removed.length).toBeGreaterThan(0);
  });

  it.each(["href", "xlink:href", " HREF ", "onclick"])("removes an animation of %j", (name) => {
    for (const tag of ["animate", "set"]) {
      const out = clean(`<svg><a><${tag} attributeName="${name}" to="javascript:alert(1)"/><text>x</text></a></svg>`);
      expect(out).not.toContain("javascript:");
      expect(out).toContain("<text>x</text>");
    }
  });

  it("keeps an animation of anything else", () => {
    const svg = '<svg><rect><animate attributeName="opacity" values="0;1"></animate></rect></svg>';
    expect(clean(svg)).toBe(svg);
  });
});

/** Parsed with scripting off, put on a page with it on: their content is read differently. */
describe("elements that hide markup from the sanitiser", () => {
  it.each(["noscript", "noembed", "noframes", "xmp", "plaintext", "template"])("removes <%s>", (tag) => {
    const out = clean(`<p>keep</p><${tag}><p title="</${tag}><img src=x onerror=alert(1)>">in</p></${tag}>`);
    expect(out).toContain("<p>keep</p>");
    expect(out).not.toContain(`<${tag}`);
    expect(out).not.toContain("onerror=");
  });
});
