import { marked } from "marked";

/**
 * Server-side markdown renderer for lesson/course bodies.
 * Content is authored in-repo, validated by the contract, and never
 * user-generated — rendering as HTML is a trusted build-time transform
 * (documented in docs 05 §3 T6). No H1 inside bodies (validator rule).
 */
export function markdownToHtml(source: string): string {
  marked.setOptions({ gfm: true, breaks: false });
  return marked.parse(source, { async: false });
}

export function MarkdownBody({ source, className }: { source: string; className?: string }) {
  return (
    <div
      className={
        "prose-gm " + (className ?? "")
      }
      dangerouslySetInnerHTML={{ __html: markdownToHtml(source) }}
    />
  );
}
