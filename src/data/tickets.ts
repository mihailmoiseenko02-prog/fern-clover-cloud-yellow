import raw from "./answers.md?raw";
import { extras, type Extra } from "./extras";

export type Ticket = {
  n: number;
  title: string;
  section: string;
  body: string;
  extra: Extra;
};

const SECTIONS: [number, number, string][] = [
  [1, 3, "I. Действительные числа"],
  [4, 13, "II. Последовательности"],
  [14, 27, "III. Предел и непрерывность"],
  [28, 42, "IV. Производная"],
  [43, 50, "V. Исследование функций"],
];

export const sections = SECTIONS;

export function sectionOf(n: number) {
  return SECTIONS.find(([a, b]) => n >= a && n <= b)?.[2] ?? "";
}

let cache: Ticket[] | null = null;

export function getTickets(): Ticket[] {
  if (cache) return cache;
  const re = /^### (\d+)\.\s+(.+)$/gm;
  const matches = [...raw.matchAll(re)];
  cache = matches.map((m, i) => {
    const n = Number(m[1]);
    const start = (m.index ?? 0) + m[0].length;
    const end = i + 1 < matches.length ? (matches[i + 1].index ?? raw.length) : raw.length;
    let body = raw.slice(start, end).trim();
    body = body.replace(/^## .+$/gm, "").trim();
    return {
      n,
      title: m[2].trim(),
      section: sectionOf(n),
      body,
      extra: extras[n],
    };
  });
  return cache;
}
