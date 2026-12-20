import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderMarkdown } from "./markdown";

function html(source: string): string {
  const { container } = render(<div>{renderMarkdown(source)}</div>);
  return (container.firstChild as HTMLElement).innerHTML;
}

describe("renderMarkdown", () => {
  it("renders paragraphs, bold and line breaks", () => {
    expect(html("Do **one** thing.\nThen rest.\n\nTomorrow, again.")).toBe(
      "<p>Do <strong>one</strong> thing.<br>Then rest.</p><p>Tomorrow, again.</p>",
    );
  });

  it("renders bullet and numbered lists", () => {
    expect(html("- Wake at 6\n- Train\n\n1. Plan\n2. Act")).toBe(
      "<ul><li>Wake at 6</li><li>Train</li></ul><ol><li>Plan</li><li>Act</li></ol>",
    );
  });

  it("keeps safe links and opens them in a new tab", () => {
    expect(html("[Read this](https://example.com/a)")).toBe(
      '<p><a href="https://example.com/a" rel="noopener noreferrer" target="_blank">Read this</a></p>',
    );
  });

  it("never renders raw HTML: a script tag stays text", () => {
    const { container } = render(
      <div>{renderMarkdown('<script>alert("x")</script> <b>hi</b>')}</div>,
    );
    expect(container.querySelector("script")).toBeNull();
    expect(container.querySelector("b")).toBeNull();
    expect(container.textContent).toBe('<script>alert("x")</script> <b>hi</b>');
  });

  it("drops links with unsafe schemes and shows their text as typed", () => {
    const { container } = render(<div>{renderMarkdown("[click](javascript:alert(1))")}</div>);
    expect(container.querySelector("a")).toBeNull();
    expect(container.textContent).toBe("[click](javascript:alert(1))");
  });
});
