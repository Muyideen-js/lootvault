import { readFileSync } from "node:fs";
import { join } from "node:path";

import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Docs · LootVault" };

/* The manual ships in the repo as docs/OPENGACHA.md. It is read at build
   time, renamed to LootVault, and its links to the protocol's own site are
   pointed at this site's pages. */
function manual(): string {
  return readFileSync(join(process.cwd(), "docs", "OPENGACHA.md"), "utf8")
    .replace(/\r\n/g, "\n")
    // Drop the repo-copy note, the contents list and the rule under it: the
    // page has its own sidebar.
    .replace(/\nThis is the documentation at[\s\S]*?\n---\n/, "\n")
    .replace(/([.:!?]\s+)NFW\b/g, "$1The protocol")
    .replace(/\[([^\]]*)\]\(https:\/\/www\.opengacha\.io\/?([^)]*)\)/g, (_, _t, p: string) => {
      const path = `/${p}`.replace(/\/$/, "") || "/";
      return `[lootvault${path === "/" ? "" : path}](${path})`;
    })
    .replace(/opengacha\.io\/(create|manage)/g, "/$1")
    .replace(/Open Gacha Protocol/g, "LootVault")
    .replace(/Open Gacha|OpenGacha/g, "LootVault")
    .replace(/nfw\.fun/g, "LootVault")
    .replace(/\bNFW\b/g, "the protocol");
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "")
    .trim()
    .replace(/ +/g, "-");

/** Inline markdown: links, bold, italics and code. */
function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|`([^`]+)`|\*([^*]+)\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const k = out.length;
    if (m[1]) {
      const href = m[2];
      out.push(
        href.startsWith("http") ? (
          <a key={k} href={href} target="_blank" rel="noreferrer" className="underline underline-offset-2" style={{ color: "var(--text)" }}>
            {m[1]}
          </a>
        ) : (
          <Link key={k} href={href} className="underline underline-offset-2" style={{ color: "var(--text)" }}>
            {m[1]}
          </Link>
        ),
      );
    } else if (m[3]) out.push(<strong key={k} style={{ color: "var(--text)", fontWeight: 600 }}>{m[3]}</strong>);
    else if (m[4])
      out.push(
        <code key={k} className="figure px-1 text-[12px]" style={{ background: "var(--well)", color: "var(--value)" }}>
          {m[4]}
        </code>,
      );
    else if (m[5]) out.push(<em key={k}>{m[5]}</em>);
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Block markdown: headings, lists, fenced code and paragraphs. */
function render(md: string): { body: ReactNode[]; toc: [string, string][] } {
  const lines = md.split("\n");
  const body: ReactNode[] = [];
  const toc: [string, string][] = [];
  let i = 0;
  const prose = "m-0 text-[14px] leading-[1.8]";
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) {
      i++;
      continue;
    }
    if (l.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      body.push(
        <pre key={body.length} className="figure scroll-quiet m-0 overflow-x-auto p-4 text-[12px] leading-[1.8]" style={{ background: "var(--well)", border: "1px solid var(--hairline)", color: "var(--value)" }}>
          {code.join("\n")}
        </pre>,
      );
      continue;
    }
    const h = /^(#{1,3}) (.*)$/.exec(l);
    if (h) {
      const level = h[1].length;
      const id = slug(h[2]);
      if (level === 1) body.push(<h1 key={body.length} className="heading m-0 text-[28px]">{h[2]}</h1>);
      else if (level === 2) {
        toc.push([id, h[2]]);
        body.push(
          <h2 key={body.length} id={id} className="heading m-0 mt-8 scroll-mt-24 pt-8 text-[22px]" style={{ borderTop: "1px dashed var(--line)" }}>
            {h[2]}
          </h2>,
        );
      } else body.push(<h3 key={body.length} id={id} className="heading m-0 mt-4 scroll-mt-24 text-[16px]">{h[2]}</h3>);
      i++;
      continue;
    }
    const ordered = /^\d+\. /.test(l);
    if (ordered || l.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && (ordered ? /^\d+\. /.test(lines[i]) : lines[i].startsWith("- "))) items.push(lines[i++].replace(/^(\d+\.|-) /, ""));
      const Tag = ordered ? "ol" : "ul";
      body.push(
        <Tag key={body.length} className={`${prose} flex flex-col gap-2 pl-5`} style={{ color: "var(--muted)", listStyle: ordered ? "decimal" : "square" }}>
          {items.map((t, j) => (
            <li key={j}>{inline(t)}</li>
          ))}
        </Tag>,
      );
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#|```|- |\d+\. )/.test(lines[i])) para.push(lines[i++]);
    body.push(
      <p key={body.length} className={prose} style={{ color: "var(--muted)" }}>
        {inline(para.join(" "))}
      </p>,
    );
  }
  return { body, toc };
}

export default function Docs() {
  const md = manual();
  const { body, toc } = render(md);
  return (
    <div className="mx-3.5" style={{ borderInline: "1px solid var(--hairline)", borderBottom: "1px solid var(--hairline)" }}>
      <main className="frame mx-auto grid max-w-[1152px] md:grid-cols-[232px_minmax(0,1fr)]">
        <aside className="hidden md:block" style={{ borderRight: "1px dashed var(--line)" }}>
          <nav className="sticky top-[80px] px-5 py-8">
            <p className="label m-0 mb-4">Contents</p>
            <ol className="m-0 flex list-none flex-col gap-1 p-0">
              {toc.map(([id, t], n) => (
                <li key={id}>
                  <a href={`#${id}`} className="flex items-baseline gap-3 py-1.5 text-[13px] transition-colors hover:text-[var(--text)]" style={{ color: "var(--muted)" }}>
                    <span className="figure text-[10.5px]" style={{ color: "var(--faint)" }}>
                      {String(n + 1).padStart(2, "0")}
                    </span>
                    {t}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </aside>
        <article className="flex min-w-0 flex-col gap-4 px-6 py-10 sm:px-10">{body}</article>
      </main>
    </div>
  );
}
