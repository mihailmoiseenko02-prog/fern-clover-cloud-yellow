import raw from "./answers.md?raw";

export type DrillKind = "Определение" | "Теорема" | "Лемма" | "Следствие" | "Критерий" | "Принцип";

export type DrillCard = {
  id: string;
  kind: DrillKind;
  title: string;
  body: string;
  ticket: number;
};

const KIND_RE =
  /^\*\*(Определение|Теорема|Лемма|Следствие|Критерий|Принцип)([^*]*)\*\*\s*(.*)$/;

function titleOf(rest: string, body: string) {
  const cleaned = rest.replace(/^[\s.(]+|[.)\s]+$/g, "").trim();
  const citation = /хорошилова|аксёнов|фихтенгольц|ильин|позняк/i.test(cleaned);
  if (!cleaned || citation) {
    const line = body.split("\n").find((l) => l.trim()) ?? "";
    const plain = line.replace(/\*\*/g, "").trim();
    return plain.length > 110 ? `${plain.slice(0, 107)}…` : plain;
  }
  return cleaned;
}

let cache: DrillCard[] | null = null;

export function getDrillCards(): DrillCard[] {
  if (cache) return cache;
  const lines = raw.split("\n");
  const cards: DrillCard[] = [];
  let ticket = 0;
  for (let i = 0; i < lines.length; i++) {
    const head = lines[i].match(/^### (\d+)\./);
    if (head) {
      ticket = Number(head[1]);
      continue;
    }
    const m = lines[i].match(KIND_RE);
    if (!m) continue;
    const kind = m[1] as DrillKind;
    const chunks: string[] = [];
    if (m[3].trim()) chunks.push(m[3].trim());
    let j = i + 1;
    while (j < lines.length) {
      const line = lines[j];
      if (/^(###|---)/.test(line) || /^\*\*/.test(line)) break;
      chunks.push(line);
      j += 1;
    }
    let body = chunks.join("\n").trim();
    body = body.split(/\n\*\*Доказательство/)[0].trim();
    if (!body) continue;
    cards.push({
      id: `d${cards.length + 1}`,
      kind,
      title: titleOf(m[2], body),
      body,
      ticket,
    });
    i = j - 1;
  }
  cache = cards;
  return cards;
}

export function shuffleCards<T>(list: T[]): T[] {
  const next = list.slice();
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const a = next[i];
    next[i] = next[j];
    next[j] = a;
  }
  return next;
}
