const SUPER: Record<string, string> = {
  "⁰": "0",
  "¹": "1",
  "²": "2",
  "³": "3",
  "⁴": "4",
  "⁵": "5",
  "⁶": "6",
  "⁷": "7",
  "⁸": "8",
  "⁹": "9",
  "⁺": "+",
  "⁻": "-",
  "ⁿ": "n",
  "ˣ": "x",
  "ᵅ": "\\alpha",
  "ᵏ": "k",
  "ᵐ": "m",
};

const SUB: Record<string, string> = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9",
  "₊": "+",
  "₋": "-",
  "ₙ": "n",
};

const SYMBOL: Record<string, string> = {
  "→": "\\to",
  "⇒": "\\Rightarrow",
  "⇔": "\\Leftrightarrow",
  "≤": "\\le",
  "≥": "\\ge",
  "≠": "\\neq",
  "∈": "\\in",
  "∉": "\\notin",
  "∼": "\\sim",
  "≡": "\\equiv",
  "∀": "\\forall",
  "∃": "\\exists",
  "∞": "\\infty",
  "·": "\\cdot",
  "×": "\\times",
  "−": "-",
  "±": "\\pm",
  "∘": "\\circ",
  "∫": "\\int",
  "Σ": "\\sum",
  "Δ": "\\Delta",
  "α": "\\alpha",
  "β": "\\beta",
  "δ": "\\delta",
  "ε": "\\varepsilon",
  "η": "\\eta",
  "θ": "\\theta",
  "λ": "\\lambda",
  "ξ": "\\xi",
  "π": "\\pi",
  "φ": "\\varphi",
  "ψ": "\\psi",
  "∩": "\\cap",
  "∅": "\\varnothing",
  "⊂": "\\subset",
  "⊃": "\\supset",
  "↗": "\\nearrow",
  "↘": "\\searrow",
  "…": "\\ldots",
  "′": "'",
  "″": "''",
  "‴": "'''",
  "Ů": "\\mathring{U}",
};

const CORE = new Set<string>([
  ...Object.keys(SUPER),
  ...Object.keys(SUB),
  ...Object.keys(SYMBOL),
  "√",
  "∛",
  "|",
  "\\",
]);

const GLUE = new Set<string>(["+", "-", "=", "<", ">", "*", "/", "^", "_", "(", ")", "[", "]", "{", "}", ".", ",", ";", ":", "!", "|"]);

const FUNCS =
  "arcsin|arccos|arctan|arccot|cot|cos|sin|tan|ln|log|exp|liminf|limsup|lim|sup|inf|max|min|sign|sh|ch|th";

function isCyr(ch: string) {
  return /[А-Яа-яЁё]/.test(ch);
}

function isCore(ch: string) {
  return /[A-Za-z0-9]/.test(ch) || CORE.has(ch);
}

function skipBalanced(s: string, i: number, open: string, close: string) {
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

function isStrong(run: string) {
  if (/[₀₁₂₃₄₅₆₇₈₉₊₋ⁿˣᵅᵏᵐ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻′″‴→⇒⇔≤≥≠∈∉∼≡∀∃∞√∛∫∘·×ΔΣŮαβδεηθλξπφψ±⊂⊃∩∅↗↘…]/.test(run))
    return true;
  if (/[_^/|\\]/.test(run)) return true;
  if (new RegExp(`\\b(${FUNCS})\\b`).test(run)) return true;
  if (/[−]/.test(run) && /[A-Za-z]/.test(run)) return true;
  if (/[A-Za-z]\s*-\s*[A-Za-z0-9(]/.test(run)) return true;
  return false;
}

function isBareVariable(run: string) {
  return /^[A-Za-z][′″‴₀₁₂₃₄₅₆₇₈₉₊₋ⁿˣᵅᵏᵐ⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]*$/.test(run);
}

function takeAtom(s: string, i: number) {
  let j = i;
  while (j < s.length && s[j] === " ") j += 1;
  if (j >= s.length) return null;
  const start = j;
  if (s[j] === "(" || s[j] === "{") {
    const open = s[j];
    const close = open === "(" ? ")" : "}";
    const end = skipBalanced(s, j, open, close);
    return { text: s.slice(j + 1, end - 1), end };
  }
  if (s[j] === "\\") {
    j += 1;
    while (j < s.length && /[a-zA-Z]/.test(s[j])) j += 1;
    while (j < s.length && (s[j] === "^" || s[j] === "_")) {
      j += 1;
      if (s[j] === "{") j = skipBalanced(s, j, "{", "}");
      else if (j < s.length) j += 1;
    }
    if (j < s.length && s[j] === "{") j = skipBalanced(s, j, "{", "}");
    return { text: s.slice(start, j), end: j };
  }
  if (/[A-Za-z0-9]/.test(s[j])) {
    j += 1;
    while (j < s.length && /[A-Za-z0-9]/.test(s[j])) j += 1;
    while (j < s.length && (s[j] === "^" || s[j] === "_")) {
      j += 1;
      if (s[j] === "{") j = skipBalanced(s, j, "{", "}");
      else if (j < s.length) j += 1;
    }
    return { text: s.slice(start, j), end: j };
  }
  return null;
}

function applyRadicals(s: string) {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    if (s[i] !== "√" && s[i] !== "∛") {
      out += s[i];
      continue;
    }
    const cube = s[i] === "∛";
    const atom = takeAtom(s, i + 1);
    if (!atom) {
      out += cube ? "\\sqrt[3]{}" : "\\sqrt{}";
      continue;
    }
    out += cube ? `\\sqrt[3]{${atom.text}}` : `\\sqrt{${atom.text}}`;
    i = atom.end - 1;
  }
  return out;
}

function applySymbols(s: string) {
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (SUPER[ch]) {
      let body = "";
      while (i < s.length && SUPER[s[i]]) body += SUPER[s[i++]];
      i -= 1;
      out += `^{${body}}`;
      continue;
    }
    if (SUB[ch]) {
      let body = "";
      while (i < s.length && SUB[s[i]]) body += SUB[s[i++]];
      i -= 1;
      out += `_{${body}}`;
      continue;
    }
    const sym = SYMBOL[ch];
    if (sym) {
      out += sym;
      const next = s[i + 1];
      if (next && /[A-Za-z0-9]/.test(next) && /[A-Za-z]$/.test(sym)) out += " ";
      continue;
    }
    out += ch;
  }
  return out;
}

function toTex(run: string) {
  let s = run.trim().replace(/[А-Яа-яЁё]+/g, (w) => `\\text{${w}}`);
  s = applySymbols(s);
  s = s.replace(new RegExp(`(?<![A-Za-z\\\\])(${FUNCS})(?![A-Za-z])`, "g"), (name) => {
    if (name === "sign" || name === "arccot") return `\\operatorname{${name}}`;
    if (name === "sh") return "\\sinh";
    if (name === "ch") return "\\cosh";
    if (name === "th") return "\\tanh";
    return `\\${name}`;
  });
  s = applyRadicals(s);
  s = s.replace(/\\(?=\s|\{)/g, "\\setminus ");
  s = s.replace(
    /(\\in|\\subset|\\supset|\\notin)\s*([RQNZ])(?![A-Za-z_{])/g,
    (_, op, set) => `${op} \\mathbb{${set}}`,
  );
  s = s.replace(/[ \t]{2,}/g, " ").trim();
  return s;
}

function braceCloses(s: string, i: number) {
  let depth = 0;
  for (let k = i; k < s.length; k++) {
    if (s[k] === "\\") {
      k += 1;
      continue;
    }
    if (s[k] === "{") depth += 1;
    else if (s[k] === "}") {
      depth -= 1;
      if (depth === 0) return true;
    }
  }
  return false;
}

function scanRun(s: string, i: number) {
  let j = i;
  if ((s[j] === "+" || s[j] === "-" || s[j] === "−") && j + 1 < s.length && isCore(s[j + 1])) j += 1;
  if (!isCore(s[j])) return null;
  let depth = 0;
  let keepCyr = false;
  while (j < s.length) {
    const ch = s[j];
    if (ch === "{" && braceCloses(s, j)) {
      depth += 1;
      keepCyr = true;
      j += 1;
      continue;
    }
    if (ch === "}" && depth > 0) {
      depth -= 1;
      if (depth === 0) keepCyr = false;
      j += 1;
      continue;
    }
    if (isCyr(ch)) {
      if (keepCyr && depth > 0) {
        j += 1;
        continue;
      }
      break;
    }
    if (isCore(ch) || GLUE.has(ch)) {
      j += 1;
      continue;
    }
    if (ch === " ") {
      let k = j + 1;
      while (k < s.length && s[k] === " ") k += 1;
      if (k < s.length && (isCore(s[k]) || GLUE.has(s[k]) || (keepCyr && isCyr(s[k])))) {
        j += 1;
        continue;
      }
      break;
    }
    break;
  }
  let end = j;
  const followedByWords = isCyr(s.slice(j).trimStart()[0] ?? "");
  if (followedByWords) {
    while (end > i && " ,;:".includes(s[end - 1])) {
      if (s[end - 1] === "." && /[0-9]/.test(s[end - 2] ?? "")) break;
      if (depth > 0) break;
      end -= 1;
    }
  }
  while (end > i && s[end - 1] === "-" && isCyr(s[end] ?? "")) end -= 1;
  if (end <= i) return null;
  return { start: i, end };
}

function emit(raw: string, heavy: boolean) {
  const tex = toTex(raw);
  if (!tex) return raw;
  const display = heavy && (/lim|[√∛∫Σ]/.test(raw) || raw.includes("/"));
  return display ? `$$${tex}$$` : `$${tex}$`;
}

function promotePlain(s: string, heavy: boolean) {
  let out = "";
  let i = 0;
  while (i < s.length) {
    if (s[i] === "(") {
      let k = i;
      while (s[k] === "(") k += 1;
      const inner = scanRun(s, k);
      if (inner && inner.start === k) {
        const raw = s.slice(i, inner.end);
        if (isStrong(raw)) {
          out += emit(raw, heavy);
          i = inner.end;
          continue;
        }
      }
    }
    const run = scanRun(s, i);
    if (!run || run.start !== i) {
      out += s[i];
      i += 1;
      continue;
    }
    const raw = s.slice(run.start, run.end);
    if (isStrong(raw) || isBareVariable(raw)) {
      out += emit(raw, heavy);
    } else out += raw;
    i = run.end;
  }
  return out;
}

export function promoteMath(text: string, heavy = false) {
  const re = /\$\$[\s\S]+?\$\$|\$[^$\n]+\$/g;
  let out = "";
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    out += promotePlain(text.slice(last, m.index), heavy);
    out += m[0];
    last = m.index + m[0].length;
  }
  out += promotePlain(text.slice(last), heavy);
  if (!/[А-Яа-яЁё$]/.test(text)) {
    out = out.replace(/^(\s*)\$([^$]+)\$(?=\s*[.,;:]?\s*$)/, (_, sp: string, tex: string) => `${sp}$$${tex}$$`);
  }
  return out;
}
