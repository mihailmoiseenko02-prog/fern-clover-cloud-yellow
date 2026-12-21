import katex from "katex";
import type { ReactNode } from "react";
import { dressTex } from "@/lib/dress-tex";
import { promoteMath } from "@/lib/promote-math";

const TERMS = ([
  ["устранимый разрыв", "t"],
  ["разрыв первого рода", "t"],
  ["разрыв второго рода", "t"],
  ["равномерная непрерывность", "t"],
  ["точная верхняя грань", "t"],
  ["точная нижняя грань", "t"],
  ["бесконечно малая последовательность", "t"],
  ["бесконечно малые последовательности", "t"],
  ["бесконечно большая последовательность", "t"],
  ["бесконечно большие последовательности", "t"],
  ["критерий Коши", "n"],
  ["теорема Вейерштрасса", "n"],
  ["теорема Больцано–Вейерштрасса", "n"],
  ["теорема Больцано-Вейерштрасса", "n"],
  ["теорема Кантора", "n"],
  ["теорема Лагранжа", "n"],
  ["теорема Коши", "n"],
  ["теорема Ферма", "n"],
  ["теорема Ролля", "n"],
  ["первый замечательный предел", "n"],
  ["правило Лопиталя", "n"],
  ["формула Тейлора", "n"],
  ["многочлен Тейлора", "t"],
  ["точка перегиба", "t"],
  ["точки перегиба", "t"],
  ["аксиома полноты", "t"],
  ["аксиома непрерывности", "t"],
  ["принцип Архимеда", "n"],
  ["односторонние производные", "t"],
  ["односторонние пределы", "t"],
  ["вертикальная асимптота", "t"],
  ["наклонная асимптота", "t"],
  ["горизонтальная асимптота", "t"],
  ["дифференцируемая функция", "t"],
  ["бесконечно малая", "t"],
  ["бесконечно большая", "t"],
  ["проколотая окрестность", "t"],
  ["остаточный член", "t"],
  ["достаточное условие", "t"],
  ["необходимое условие", "t"],
  ["локальный экстремум", "t"],
  ["выпуклость вниз", "t"],
  ["выпуклость вверх", "t"],
  ["число e", "n"],
] as [string, "t" | "n"][]).sort((a, b) => b[0].length - a[0].length);

function highlight(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let i = 0;
  let key = 0;
  const lower = text.toLowerCase();
  while (i < text.length) {
    let hit: [string, "t" | "n"] | null = null;
    let at = -1;
    for (const term of TERMS) {
      const pos = lower.indexOf(term[0].toLowerCase(), i);
      if (pos !== -1 && (at === -1 || pos < at)) {
        at = pos;
        hit = term;
      }
    }
    if (!hit || at < 0) {
      nodes.push(text.slice(i));
      break;
    }
    if (at > i) nodes.push(text.slice(i, at));
    const raw = text.slice(at, at + hit[0].length);
    nodes.push(
      <mark key={key++} className={hit[1] === "n" ? "mark-name" : "mark-term"}>
        {raw}
      </mark>,
    );
    i = at + hit[0].length;
  }
  return nodes;
}

function MathSpan({ tex, display }: { tex: string; display?: boolean }) {
  const html = katex.renderToString(dressTex(tex, !!display), {
    throwOnError: false,
    displayMode: !!display,
    output: "html",
  });
  if (display) {
    return (
      <span
        className="math-display my-3 block overflow-x-auto text-center"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
  return (
    <span
      className="math-inline"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function Inline({ text, heavy }: { text: string; heavy?: boolean }) {
  text = promoteMath(text, !!heavy);
  const re = /\$\$([^$]+)\$\$|\$([^$]+)\$|\*\*([^*]+)\*\*|`([^`]+)`/g;
  const nodes: ReactNode[] = [];
  let last = 0;
  let key = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(...wrap(text.slice(last, m.index), key));
    key += 1;
    if (m[1] != null) nodes.push(<MathSpan key={key} tex={m[1]} display />);
    else if (m[2] != null) nodes.push(<MathSpan key={key} tex={m[2]} />);
    else if (m[3] != null)
      nodes.push(
        <strong key={key} className="font-semibold text-ink">
          {highlight(m[3])}
        </strong>,
      );
    else if (m[4] != null)
      nodes.push(
        <code key={key} className="rounded bg-paper-2 px-1 font-sans text-sm">
          {m[4]}
        </code>,
      );
    last = m.index + m[0].length;
    key += 1;
  }
  if (last < text.length) nodes.push(...wrap(text.slice(last), key));
  return <>{nodes}</>;
}

function wrap(text: string, key: number) {
  return [<span key={key}>{highlight(text)}</span>];
}

export function RichText({ text, className, heavy }: { text: string; className?: string; heavy?: boolean }) {
  const blocks = text.trim().split(/\n\n+/);
  return (
    <div className={className}>
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter((l) => l.length > 0);
        if (lines.length > 0 && lines.every((l) => /^\s*[-•]\s+/.test(l))) {
          return (
            <ul key={i} className="my-2 list-disc space-y-1 pl-5">
              {lines.map((l, j) => (
                <li key={j}>
                  <Inline text={l.replace(/^\s*[-•]\s+/, "")} heavy={heavy} />
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="my-2">
            {lines.map((l, j) => (
              <span key={j}>
                {j > 0 && <br />}
                <Inline text={l} heavy={heavy} />
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function inlineOnly(text: string) {
  return <Inline text={text} heavy />;
}

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i += 1;
      continue;
    }
    if (/^---+$/.test(line.trim())) {
      blocks.push(<hr key={key++} className="my-5 border-line" />);
      i += 1;
      continue;
    }
    if (line.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        const raw = lines[i];
        if (!/^\|\s*-+/.test(raw)) {
          rows.push(
            raw
              .split("|")
              .slice(1, -1)
              .map((c) => c.trim()),
          );
        }
        i += 1;
      }
      blocks.push(
        <div key={key++} className="my-3 overflow-x-auto">
          <table className="w-full border-collapse font-sans text-sm">
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri} className={ri === 0 ? "bg-blue-soft" : ri % 2 ? "bg-chalk" : ""}>
                  {r.map((c, ci) => (
                    <td key={ci} className="border border-line px-2 py-1 align-top">
                      {inlineOnly(c)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul key={key++} className="my-2 list-disc space-y-1 pl-5">
          {items.map((it, j) => (
            <li key={j}>{inlineOnly(it)}</li>
          ))}
        </ul>,
      );
      continue;
    }
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={key++} className="my-2 list-decimal space-y-1 pl-5">
          {items.map((it, j) => (
            <li key={j}>{inlineOnly(it)}</li>
          ))}
        </ol>,
      );
      continue;
    }
    const para: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].startsWith("|") &&
      !/^---+$/.test(lines[i].trim()) &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !/^\d+\.\s+/.test(lines[i])
    ) {
      para.push(lines[i]);
      i += 1;
    }
    blocks.push(
      <p key={key++} className="my-3">
        {para.map((l, j) => (
          <span key={j}>
            {j > 0 && " "}
            {inlineOnly(l)}
          </span>
        ))}
      </p>,
    );
  }

  return <div className="prose-ticket">{blocks}</div>;
}
