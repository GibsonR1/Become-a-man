import type { ReactNode } from "react";

/**
 * A safe renderer for the small markdown subset the coach writes: paragraphs, **bold**,
 * bullet and numbered lists, and [links](https://...). It builds React elements from plain
 * text, so HTML in a message is shown as text and never parsed. Links are kept only for
 * http, https and mailto addresses.
 */

const SAFE_URL = /^(https?:\/\/|mailto:)/i;
const INLINE = /\*\*(.+?)\*\*|\[([^\]\n]+)\]\(([^)\s]+)\)/g;

function inline(text: string, keyPrefix: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let index = 0;
  for (const match of text.matchAll(INLINE)) {
    const start = match.index;
    if (start > last) out.push(text.slice(last, start));
    const [whole, bold, label, url] = match;
    const key = `${keyPrefix}-${String(index++)}`;
    if (bold !== undefined) {
      out.push(<strong key={key}>{bold}</strong>);
    } else if (label !== undefined && url !== undefined && SAFE_URL.test(url)) {
      out.push(
        <a key={key} href={url} rel="noopener noreferrer" target="_blank">
          {label}
        </a>,
      );
    } else {
      out.push(whole);
    }
    last = start + whole.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

type Block =
  | { readonly kind: "p"; readonly lines: string[] }
  | { readonly kind: "ul" | "ol"; readonly items: string[] };

const BULLET = /^\s*[-*]\s+(.*)$/;
const NUMBERED = /^\s*\d+[.)]\s+(.*)$/;

function blocks(source: string): Block[] {
  const result: Block[] = [];
  for (const line of source.replace(/\r\n?/g, "\n").split("\n")) {
    const bullet = BULLET.exec(line);
    const numbered = NUMBERED.exec(line);
    const current = result.at(-1);
    const item = bullet?.[1] ?? numbered?.[1];
    if (item !== undefined) {
      const kind = bullet ? "ul" : "ol";
      if (current?.kind === kind) current.items.push(item);
      else result.push({ kind, items: [item] });
    } else if (line.trim() === "") {
      result.push({ kind: "p", lines: [] });
    } else if (current?.kind === "p") {
      current.lines.push(line.trim());
    } else {
      result.push({ kind: "p", lines: [line.trim()] });
    }
  }
  return result.filter((block) => (block.kind === "p" ? block.lines.length > 0 : true));
}

/** Renders the subset as React elements. */
export function renderMarkdown(source: string): ReactNode[] {
  return blocks(source).map((block, i) => {
    const key = `b${String(i)}`;
    if (block.kind === "p") {
      return (
        <p key={key}>
          {block.lines.flatMap((line, j) =>
            j === 0
              ? inline(line, `${key}-${String(j)}`)
              : [<br key={`${key}-br${String(j)}`} />, ...inline(line, `${key}-${String(j)}`)],
          )}
        </p>
      );
    }
    const List = block.kind;
    return (
      <List key={key}>
        {block.items.map((item, j) => (
          <li key={`${key}-${String(j)}`}>{inline(item, `${key}-${String(j)}`)}</li>
        ))}
      </List>
    );
  });
}
