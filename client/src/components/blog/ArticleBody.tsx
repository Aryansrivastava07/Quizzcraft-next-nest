import type { ReactNode } from "react";

// Render a small text format as React nodes. Only explicit HTTP(S) and local
// paths become links. Raw HTML stays text in both the preview and publication.
function inline(text: string) {
  const parts: ReactNode[] = [];
  const links = /\[([^\[\]\n]+)\]\(([^()\s]+)\)(\{sponsored\})?/g;
  let offset = 0;
  for (const match of text.matchAll(links)) {
    parts.push(text.slice(offset, match.index));
    const [, label, href, paid] = match;
    const safe =
      !/[\\\u0000-\u001f]/.test(href) &&
      /^(?:https?:\/\/[^/]|\/(?!\/))/i.test(href);
    parts.push(
      safe ? (
        <a
          key={match.index}
          href={href}
          rel={paid ? "sponsored" : undefined}
          className="text-primary underline underline-offset-4"
        >
          {label}
        </a>
      ) : (
        label
      ),
    );
    offset = match.index + match[0].length;
  }
  parts.push(text.slice(offset));
  return parts;
}
export default function ArticleBody({ body }: { body: string }) {
  return (
    <div className="space-y-5 text-lg leading-relaxed break-words">
      {body
        .trim()
        .split(/\r?\n\s*\n/)
        .map((block, i) =>
          block.startsWith("## ") ? (
            <h2
              key={i}
              className="pt-4 font-headline-sm text-2xl font-semibold"
            >
              {block.slice(3)}
            </h2>
          ) : (
            <p key={i} className="whitespace-pre-line">
              {inline(block)}
            </p>
          ),
        )}
    </div>
  );
}
