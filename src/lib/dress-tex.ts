const BIG =
  /^(?:\\(?:limsup|liminf|lim|sup|inf|max|min|sum|prod|bigcup|bigcap))(?!\\limits|[a-zA-Z])/;
const FUNCS = new Set([
  "sin",
  "cos",
  "tan",
  "cot",
  "ln",
  "log",
  "exp",
  "arcsin",
  "arccos",
  "arctan",
  "tg",
  "ctg",
  "sh",
  "ch",
  "th",
  "sec",
  "csc",
]);

function skipBalanced(s: string, i: number, open: string, close: string): number {
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    if (s[j] === "\\") {
      j += 1;
      continue;
    }
    if (s[j] === open) depth += 1;
    else if (s[j] === close) {
      depth -= 1;
      if (depth === 0) return j + 1;
    }
  }
  return s.length;
}

function readAtom(s: string, i: number): { start: number; end: number } | null {
  let j = i;
  while (j < s.length && s[j] === " ") j += 1;
  if (j >= s.length) return null;
  const start = j;
  const c = s[j];

  const takeScript = () => {
    while (j < s.length && (s[j] === "^" || s[j] === "_")) {
      j += 1;
      while (j < s.length && s[j] === " ") j += 1;
      if (j >= s.length) return;
      if (s[j] === "{") j = skipBalanced(s, j, "{", "}");
      else if (s[j] === "(") j = skipBalanced(s, j, "(", ")");
      else if (s[j] === "\\") {
        const inner = readAtom(s, j);
        j = inner ? inner.end : j + 1;
      } else j += 1;
    }
  };

  const takeCall = () => {
    while (j < s.length && s[j] === " ") j += 1;
    if (j < s.length && (s[j] === "(" || s[j] === "[")) {
      const open = s[j];
      const close = open === "(" ? ")" : "]";
      j = skipBalanced(s, j, open, close);
    }
  };

  if (c === "{") j = skipBalanced(s, j, "{", "}");
  else if (c === "(") j = skipBalanced(s, j, "(", ")");
  else if (c === "[") j = skipBalanced(s, j, "[", "]");
  else if (c === "\\") {
    j += 1;
    let name = "";
    if (j < s.length && /[a-zA-Z]/.test(s[j])) {
      const nameStart = j;
      while (j < s.length && /[a-zA-Z]/.test(s[j])) j += 1;
      name = s.slice(nameStart, j);
    } else if (j < s.length) j += 1;
    takeScript();
    if (FUNCS.has(name)) takeCall();
  } else if (/[0-9a-zA-Z]/.test(c)) {
    while (j < s.length && /[0-9a-zA-Z]/.test(s[j])) j += 1;
    takeScript();
    takeCall();
  } else return null;

  if (j <= start) return null;
  return { start, end: j };
}

type Tok = { atom: boolean; text: string };

function tokenize(s: string): Tok[] {
  const toks: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    if (s[i] === " ") {
      i += 1;
      continue;
    }
    if (s[i] === "/" && s[i - 1] !== "\\") {
      toks.push({ atom: false, text: "/" });
      i += 1;
      continue;
    }
    const atom = readAtom(s, i);
    if (atom && atom.start === i) {
      toks.push({ atom: true, text: s.slice(atom.start, atom.end) });
      i = atom.end;
      continue;
    }
    let j = i + 1;
    while (j < s.length && s[j] !== " " && s[j] !== "/") {
      const next = readAtom(s, j);
      if (next && next.start === j) break;
      j += 1;
    }
    toks.push({ atom: false, text: s.slice(i, j) });
    i = j;
  }
  return toks;
}

function parenInsides(text: string): string {
  let out = "";
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "\\") {
      out += text[i];
      if (i + 1 < text.length) out += text[++i];
      continue;
    }
    if (text[i] === "(") {
      const end = skipBalanced(text, i, "(", ")");
      if (text[end - 1] === ")") {
        out += `(${slashInside(text.slice(i + 1, end - 1))})`;
        i = end - 1;
        continue;
      }
    }
    out += text[i];
  }
  return out;
}

function isBig(text: string) {
  return BIG.test(text);
}

const REL =
  /^\\(?:sim|simeq|approx|equiv|to|mapsto|le|ge|leq|geq|neq|ne|in|notin|subset|supset|subseteq|supseteq|Rightarrow|Leftrightarrow|forall|exists|ldots|cdots|mid)(?![a-zA-Z])/;

function blocksFrac(text: string) {
  return isBig(text) || REL.test(text.trim());
}

function stripParen(s: string) {
  const t = s.trim();
  if (t.startsWith("(") && t.endsWith(")") && skipBalanced(t, 0, "(", ")") === t.length) {
    return t.slice(1, -1).trim();
  }
  return s;
}

function glue(parts: string[]) {
  return parts.reduce((acc, part) => {
    if (!acc) return part;
    const needSpace = /[a-zA-Z]$/.test(acc) && /^[A-Za-z\\0-9]/.test(part);
    return acc + (needSpace ? " " : "") + part;
  }, "");
}

function slashInside(s: string): string {
  const toks = tokenize(s).map((t) => (t.atom ? { ...t, text: parenInsides(t.text) } : t));
  const out: Tok[] = [];
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].text !== "/") {
      out.push(toks[i]);
      continue;
    }
    const left: string[] = [];
    while (out.length && out[out.length - 1].atom && !blocksFrac(out[out.length - 1].text)) {
      left.unshift(out.pop()!.text);
    }
    const right: string[] = [];
    let R = i + 1;
    while (R < toks.length && toks[R].atom && !blocksFrac(toks[R].text)) {
      right.push(toks[R].text);
      R += 1;
    }
    if (left.length && right.length) {
      out.push({ atom: true, text: `\\frac{${stripParen(glue(left))}}{${stripParen(glue(right))}}` });
      i = R - 1;
    } else {
      for (const t of left) out.push({ atom: true, text: t });
      out.push(toks[i]);
    }
  }
  return glue(out.map((t) => t.text));
}

const ADD_LIMITS =
  /\\(limsup|liminf|lim|sup|inf|max|min|sum|prod|bigcup|bigcap)(?!\\limits|[a-zA-Z])/g;
const HEAVY = /\\(frac|dfrac|limits|sum|prod|int)(?![a-zA-Z])/;

export function dressTex(tex: string, display: boolean): string {
  let t = slashInside(tex.trim()).replace(ADD_LIMITS, "$&\\limits");
  if (!display && HEAVY.test(t) && !t.startsWith("\\displaystyle")) t = `\\displaystyle ${t}`;
  return t;
}
