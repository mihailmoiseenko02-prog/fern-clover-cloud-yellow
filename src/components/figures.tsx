import { useMemo, useState, type ReactNode } from "react";

type Pt = { x: number; y: number; label: string };

function useMap(
  xmin: number,
  xmax: number,
  ymin: number,
  ymax: number,
  w = 640,
  h = 300,
  pad = 36,
) {
  const X = (x: number) => pad + ((x - xmin) / (xmax - xmin)) * (w - 2 * pad);
  const Y = (y: number) => pad + ((ymax - y) / (ymax - ymin)) * (h - 2 * pad);
  return { X, Y, w, h, pad, xmin, xmax, ymin, ymax };
}

function Axes({
  X,
  Y,
  w,
  h,
  pad,
  xmin,
  xmax,
  ymin,
  ymax,
}: ReturnType<typeof useMap>) {
  const x0 = xmin < 0 && xmax > 0 ? X(0) : X(xmin);
  const y0 = ymin < 0 && ymax > 0 ? Y(0) : Y(ymin);
  const ticks: { x: number; y: number; t: string; anchor: "x" | "y" }[] = [];
  const xStep = niceStep(xmax - xmin);
  const yStep = niceStep(ymax - ymin);
  for (let x = Math.ceil(xmin / xStep) * xStep; x <= xmax + 1e-9; x += xStep) {
    if (Math.abs(x) < 1e-9) continue;
    ticks.push({ x: X(x), y: y0, t: fmt(x), anchor: "x" });
  }
  for (let y = Math.ceil(ymin / yStep) * yStep; y <= ymax + 1e-9; y += yStep) {
    if (Math.abs(y) < 1e-9) continue;
    ticks.push({ x: x0, y: Y(y), t: fmt(y), anchor: "y" });
  }
  return (
    <g className="text-muted">
      <line x1={pad} y1={y0} x2={w - pad} y2={y0} className="stroke-line" strokeWidth="1" />
      <line x1={x0} y1={pad} x2={x0} y2={h - pad} className="stroke-line" strokeWidth="1" />
      {ticks.map((t, i) => (
        <g key={i}>
          {t.anchor === "x" ? (
            <text x={t.x} y={y0 + 14} textAnchor="middle" className="fill-muted" fontSize="11">
              {t.t}
            </text>
          ) : (
            <text x={x0 - 8} y={t.y + 4} textAnchor="end" className="fill-muted" fontSize="11">
              {t.t}
            </text>
          )}
        </g>
      ))}
    </g>
  );
}

function niceStep(span: number) {
  const raw = span / 6;
  const p = Math.pow(10, Math.floor(Math.log10(raw)));
  const n = raw / p;
  const m = n < 1.5 ? 1 : n < 3.5 ? 2 : n < 7.5 ? 5 : 10;
  return m * p;
}

function fmt(v: number) {
  const r = Math.round(v * 100) / 100;
  return String(r);
}

function pathOf(
  fn: (x: number) => number,
  xmin: number,
  xmax: number,
  ymin: number,
  ymax: number,
  X: (x: number) => number,
  Y: (y: number) => number,
  breaks: number[] = [],
) {
  const cuts = [...breaks].sort((a, b) => a - b);
  const segs: string[] = [];
  const pieces = [xmin, ...cuts.flatMap((c) => [c, c]), xmax];
  for (let s = 0; s < pieces.length; s += 2) {
    const a = pieces[s];
    const b = pieces[s + 1];
    if (!(b > a)) continue;
    let d = "";
    const n = 180;
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n;
      const y = fn(x);
      if (!Number.isFinite(y) || y < ymin - 2 || y > ymax + 2) {
        d += " M ";
        continue;
      }
      const cmd = d.endsWith(" M ") || d === "" ? "M" : "L";
      d += `${cmd}${X(x).toFixed(1)},${Y(Math.min(ymax, Math.max(ymin, y))).toFixed(1)} `;
    }
    if (d.trim()) segs.push(d.trim());
  }
  return segs;
}

function Frame({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="my-3 overflow-hidden rounded-xl border border-line bg-chalk">
      {children}
      <figcaption className="border-t border-line px-3 py-2 font-sans text-sm leading-snug text-muted">
        {caption}
      </figcaption>
    </figure>
  );
}

function Plot({
  fn,
  xmin,
  xmax,
  ymin,
  ymax,
  breaks = [],
  vlines = [],
  slants = [],
  points = [],
  caption,
  extra,
}: {
  fn: (x: number) => number;
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
  breaks?: number[];
  vlines?: { x: number; label: string }[];
  slants?: { k: number; b: number; label: string }[];
  points?: Pt[];
  caption: string;
  extra?: ReactNode;
}) {
  const m = useMap(xmin, xmax, ymin, ymax);
  const segs = pathOf(fn, xmin, xmax, ymin, ymax, m.X, m.Y, breaks);
  return (
    <Frame caption={caption}>
      <svg viewBox={`0 0 ${m.w} ${m.h}`} className="h-auto w-full">
        <Axes {...m} />
        {vlines.map((v) => (
          <g key={v.label}>
            <line
              x1={m.X(v.x)}
              x2={m.X(v.x)}
              y1={m.pad}
              y2={m.h - m.pad}
              className="stroke-rose"
              strokeDasharray="5 4"
              strokeWidth="1.5"
            />
            <text x={m.X(v.x) + 4} y={m.pad + 14} className="fill-rose" fontSize="12">
              {v.label}
            </text>
          </g>
        ))}
        {slants.map((s) => {
          const y1 = s.k * xmin + s.b;
          const y2 = s.k * xmax + s.b;
          return (
            <g key={s.label}>
              <line
                x1={m.X(xmin)}
                y1={m.Y(y1)}
                x2={m.X(xmax)}
                y2={m.Y(y2)}
                className="stroke-amber"
                strokeDasharray="6 4"
                strokeWidth="1.6"
              />
              <text x={m.w - m.pad - 4} y={m.Y(y2) - 6} textAnchor="end" className="fill-amber" fontSize="12">
                {s.label}
              </text>
            </g>
          );
        })}
        {segs.map((d, i) => (
          <path key={i} d={d} className="stroke-blue fill-none" strokeWidth="2.2" />
        ))}
        {points.map((p) => (
          <g key={p.label}>
            <circle cx={m.X(p.x)} cy={m.Y(p.y)} r="4" className="fill-green stroke-chalk" strokeWidth="1.5" />
            <text x={m.X(p.x) + 6} y={m.Y(p.y) - 8} className="fill-green" fontSize="12">
              {p.label}
            </text>
          </g>
        ))}
        {extra}
      </svg>
    </Frame>
  );
}

function EpsilonDemo() {
  const [eps, setEps] = useState(0.25);
  const N = Math.max(1, Math.ceil(1 / eps));
  const m = useMap(0, 24, -0.05, 1.15, 640, 280, 32);
  const pts = useMemo(
    () => Array.from({ length: 22 }, (_, i) => ({ n: i + 1, y: 1 / (i + 1) })),
    [],
  );
  return (
    <Frame caption={`Последовательность xₙ = 1/n → 0. Двигайте ε: хвост n > N = ⌈1/ε⌉ = ${N} целиком лежит в (0−ε, 0+ε). Конечное число точек слева от N на предел не влияет.`}>
      <svg viewBox={`0 0 ${m.w} ${m.h}`} className="h-auto w-full">
        <rect
          x={m.X(0)}
          y={m.Y(eps)}
          width={m.w - 2 * m.pad}
          height={m.Y(-eps) - m.Y(eps)}
          className="fill-green-soft"
        />
        <Axes {...m} />
        <line x1={m.X(N)} x2={m.X(N)} y1={m.pad} y2={m.h - m.pad} className="stroke-amber" strokeDasharray="4 3" />
        <text x={m.X(N) + 4} y={m.pad + 14} className="fill-amber" fontSize="12">
          N={N}
        </text>
        {pts.map((p) => (
          <circle
            key={p.n}
            cx={m.X(p.n)}
            cy={m.Y(p.y)}
            r="3.5"
            className={p.n > N ? "fill-green" : "fill-blue"}
          />
        ))}
      </svg>
      <div className="flex items-center gap-3 px-3 pb-3 font-sans text-sm">
        <span className="text-muted">ε = {eps.toFixed(2)}</span>
        <input
          className="h-2 flex-1 accent-green"
          type="range"
          min={0.06}
          max={0.7}
          step={0.01}
          value={eps}
          onChange={(e) => setEps(Number(e.target.value))}
          aria-label="Эпсилон"
        />
      </div>
    </Frame>
  );
}

function GapFigure() {
  return (
    <Frame caption="На прямой Q между любыми двумя числами есть ещё одно, но «дыры» остаются: сечение A = {r ∈ Q : r ≤ 0 или r² < 2}, B = {r ∈ Q : r > 0 и r² > 2} не разделяется рациональным числом. В R дыру закрывает √2 — это и есть содержание аксиомы полноты.">
      <svg viewBox="0 0 640 220" className="h-auto w-full">
        <line x1="40" y1="110" x2="600" y2="110" className="stroke-ink" strokeWidth="1.5" />
        <polygon points="600,110 590,105 590,115" className="fill-ink" />
        {[0, 1, 1.4, 2, 3].map((x) => (
          <g key={x}>
            <line x1={80 + x * 140} y1="104" x2={80 + x * 140} y2="116" className="stroke-ink" />
            <text x={80 + x * 140} y="140" textAnchor="middle" className="fill-ink" fontSize="13">
              {x === 1.4 ? "√2" : String(x)}
            </text>
          </g>
        ))}
        <circle cx={80 + 1.4 * 140} cy="110" r="7" className="fill-chalk stroke-rose" strokeWidth="2" />
        <text x={80 + 1.4 * 140} y="78" textAnchor="middle" className="fill-rose" fontSize="13">
          щель в Q
        </text>
        <text x="70" y="40" className="fill-green" fontSize="13">
          {"A: r² < 2"}
        </text>
        <text x="430" y="40" className="fill-blue" fontSize="13">
          {"B: r² > 2"}
        </text>
        <path d="M80 96 H270" className="stroke-green" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
        <path d="M310 96 H560" className="stroke-blue" strokeWidth="6" strokeLinecap="round" opacity="0.85" />
      </svg>
    </Frame>
  );
}

function SinGeom() {
  const x = 0.85;
  const R = 150;
  const cx = 70;
  const cy = 230;
  const px = cx + R * Math.cos(x);
  const py = cy - R * Math.sin(x);
  const tx = cx + R;
  const ty = cy - R * Math.tan(x);
  return (
    <Frame caption="Первый замечательный предел геометрически: при 0 < x < π/2 площадь треугольника с sin x меньше площади сектора (она равна x/2 при R = 1) и меньше площади треугольника с tan x. Отсюда sin x < x < tan x, и после деления на sin x > 0 зажимаем cos x < (sin x)/x < 1. При x → 0 косинус → 1, значит (sin x)/x → 1.">
      <svg viewBox="0 0 640 300" className="h-auto w-full">
        <line x1={cx} y1={cy} x2={520} y2={cy} className="stroke-ink" strokeWidth="1.2" />
        <line x1={cx} y1={cy} x2={cx} y2={30} className="stroke-ink" strokeWidth="1.2" />
        <path
          d={`M ${cx + R} ${cy} A ${R} ${R} 0 0 0 ${cx} ${cy - R}`}
          className="stroke-line fill-none"
          strokeWidth="1.4"
        />
        <path d={`M ${cx + R} ${cy} A ${R} ${R} 0 0 0 ${px} ${py}`} className="stroke-amber fill-none" strokeWidth="3" />
        <line x1={cx} y1={cy} x2={px} y2={py} className="stroke-blue" strokeWidth="1.6" />
        <line x1={px} y1={py} x2={px} y2={cy} className="stroke-green" strokeWidth="2" />
        <line x1={tx} y1={cy} x2={tx} y2={ty} className="stroke-rose" strokeWidth="2" />
        <line x1={cx} y1={cy} x2={tx} y2={ty} className="stroke-rose" strokeWidth="1" strokeDasharray="4 3" />
        <text x={px + 6} y={(py + cy) / 2} className="fill-green" fontSize="13">
          sin x
        </text>
        <text x={tx + 6} y={(ty + cy) / 2} className="fill-rose" fontSize="13">
          tan x
        </text>
        <text x={cx + 46} y={cy - 18} className="fill-amber" fontSize="13">
          дуга x
        </text>
        <text x={cx + 8} y={cy + 18} className="fill-ink" fontSize="12">
          1
        </text>
      </svg>
    </Frame>
  );
}

function Breaks() {
  return (
    <Frame caption="Три рода разрыва. Слева устранимый: предел есть, значения нет или оно «не то» — дырку можно заклеить. В центре скачок (первый род): оба односторонних предела конечны и различны. Справа второй род: хотя бы один односторонний предел бесконечен или не существует.">
      <svg viewBox="0 0 640 220" className="h-auto w-full">
        <g>
          <text x="40" y="24" className="fill-ink" fontSize="13">устранимый</text>
          <path d="M30 120 Q 90 40 150 100" className="stroke-blue fill-none" strokeWidth="2" />
          <path d="M150 100 Q 190 140 230 90" className="stroke-blue fill-none" strokeWidth="2" />
          <circle cx="150" cy="100" r="4" className="fill-chalk stroke-rose" strokeWidth="2" />
        </g>
        <g>
          <text x="250" y="24" className="fill-ink" fontSize="13">скачок</text>
          <path d="M250 150 H 330" className="stroke-blue fill-none" strokeWidth="2" />
          <path d="M330 70 H 420" className="stroke-blue fill-none" strokeWidth="2" />
          <circle cx="330" cy="150" r="4" className="fill-blue" />
          <circle cx="330" cy="70" r="4" className="fill-chalk stroke-blue" strokeWidth="2" />
        </g>
        <g>
          <text x="450" y="24" className="fill-ink" fontSize="13">второй род</text>
          <path d="M450 160 C 500 150 520 40 540 30" className="stroke-blue fill-none" strokeWidth="2" />
          <path d="M540 190 C 560 120 600 100 620 90" className="stroke-blue fill-none" strokeWidth="2" />
          <line x1="540" y1="20" x2="540" y2="200" className="stroke-rose" strokeDasharray="4 3" />
        </g>
      </svg>
    </Frame>
  );
}

function ConvexPair() {
  return (
    <Frame caption="Чаша ∪: f″ > 0, график выше касательной и ниже хорды — выпуклость вниз (у Аксёнова её же называют вогнутостью). Купол ∩: f″ < 0, график ниже касательной и выше хорды — выпуклость вверх. На экзамене сначала рисуйте сторону касательной, потом называйте направление.">
      <svg viewBox="0 0 640 260" className="h-auto w-full">
        <text x="70" y="28" className="fill-green" fontSize="14">{"выпуклость вниз, f″>0"}</text>
        <path d="M40 200 Q 160 40 280 200" className="stroke-blue fill-none" strokeWidth="2.4" />
        <line x1="70" y1="150" x2="250" y2="150" className="stroke-amber" strokeWidth="1.6" />
        <text x="150" y="142" textAnchor="middle" className="fill-amber" fontSize="12">касательная ниже</text>
        <line x1="60" y1="170" x2="260" y2="170" className="stroke-rose" strokeDasharray="5 4" />
        <text x="160" y="164" textAnchor="middle" className="fill-rose" fontSize="12">хорда выше</text>
        <text x="390" y="28" className="fill-blue" fontSize="14">{"выпуклость вверх, f″<0"}</text>
        <path d="M340 60 Q 470 220 600 60" className="stroke-blue fill-none" strokeWidth="2.4" />
        <line x1="380" y1="120" x2="560" y2="120" className="stroke-amber" strokeWidth="1.6" />
        <text x="470" y="112" textAnchor="middle" className="fill-amber" fontSize="12">касательная выше</text>
      </svg>
    </Frame>
  );
}

function RolleLagrange() {
  return (
    <Frame caption="Ролль: если f(a) = f(b) и есть производная, между a и b найдётся горизонтальная касательная. Лагранж: на хорде AB есть касательная с тем же наклоном — это Ролль для вспомогательной функции «график минус хорда». Коши — та же идея для пары функций, то есть для кривой x = g(t), y = f(t).">
      <svg viewBox="0 0 640 240" className="h-auto w-full">
        <text x="40" y="22" className="fill-ink" fontSize="13">Ролль</text>
        <path d="M40 150 C 90 150 100 50 150 70 C 200 90 210 160 270 150" className="stroke-blue fill-none" strokeWidth="2.2" />
        <line x1="40" y1="150" x2="270" y2="150" className="stroke-line" />
        <line x1="120" y1="58" x2="190" y2="58" className="stroke-amber" strokeWidth="1.8" />
        <text x="300" y="22" className="fill-ink" fontSize="13">Лагранж</text>
        <path d="M320 180 C 380 170 420 40 470 80 C 520 120 560 70 610 60" className="stroke-blue fill-none" strokeWidth="2.2" />
        <line x1="320" y1="180" x2="610" y2="60" className="stroke-rose" strokeDasharray="5 4" />
        <line x1="430" y1="52" x2="520" y2="18" className="stroke-amber" strokeWidth="1.8" />
      </svg>
    </Frame>
  );
}

function NestedFig() {
  return (
    <Frame caption="Лемма о вложенных отрезках: aₙ растёт, bₙ убывает, aₙ ≤ bₙ. Пределы существуют по Вейерштрассу, и любой c между lim aₙ и lim bₙ лежит во всех отрезках. Если длины → 0, точка одна: это и есть общий предел концов.">
      <svg viewBox="0 0 640 200" className="h-auto w-full">
        {[
          [40, 600, "1"],
          [90, 540, "2"],
          [150, 470, "3"],
          [210, 400, "n"],
        ].map(([x1, x2, lab], i) => (
          <g key={i}>
            <line x1={x1} y1={40 + i * 36} x2={x2} y2={40 + i * 36} className="stroke-blue" strokeWidth="8" strokeLinecap="round" />
            <text x={20} y={46 + i * 36} className="fill-muted" fontSize="12">{lab}</text>
          </g>
        ))}
        <line x1="300" y1="20" x2="300" y2="180" className="stroke-green" strokeDasharray="4 3" />
        <text x="306" y="176" className="fill-green" fontSize="13">c</text>
      </svg>
    </Frame>
  );
}

function SchemeLab() {
  const [show, setShow] = useState({ asy: true, ext: true, bend: true });
  const fn = (x: number) => x + 1 + 1 / (x - 1);
  const m = useMap(-2.5, 5.5, -6, 9, 720, 360, 40);
  const left = pathOf(fn, -2.5, 0.92, -6, 9, m.X, m.Y);
  const right = pathOf(fn, 1.08, 5.5, -6, 9, m.X, m.Y);
  const toggles = [
    ["asy", "асимптоты"],
    ["ext", "экстремумы"],
    ["bend", "выпуклость"],
  ] as const;
  return (
    <Frame caption="Живой чертёж к билету 50: f(x) = x²/(x−1) = x + 1 + 1/(x−1). Вертикаль x = 1, наклонная y = x + 1. Локальный максимум (0, 0), локальный минимум (2, 4). Слева от разрыва выпуклость вверх (f″ < 0), справа — вниз (f″ > 0). Перегиба нет.">
      <div className="flex flex-wrap gap-2 px-3 pt-3 font-sans text-sm">
        {toggles.map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setShow((s) => ({ ...s, [k]: !s[k] }))}
            className={
              show[k]
                ? "rounded-full bg-green px-3 py-1 text-chalk"
                : "rounded-full border border-line bg-paper px-3 py-1 text-ink"
            }
          >
            {label}
          </button>
        ))}
      </div>
      <svg viewBox={`0 0 ${m.w} ${m.h}`} className="h-auto w-full">
        <Axes {...m} />
        {show.asy && (
          <g>
            <line x1={m.X(1)} x2={m.X(1)} y1={m.pad} y2={m.h - m.pad} className="stroke-rose" strokeDasharray="5 4" strokeWidth="1.5" />
            <text x={m.X(1) + 6} y={m.pad + 16} className="fill-rose" fontSize="12">x = 1</text>
            <line
              x1={m.X(-2.5)}
              y1={m.Y(-2.5 + 1)}
              x2={m.X(5.5)}
              y2={m.Y(5.5 + 1)}
              className="stroke-amber"
              strokeDasharray="6 4"
              strokeWidth="1.6"
            />
            <text x={m.X(4.4)} y={m.Y(5.4) - 8} className="fill-amber" fontSize="12">y = x+1</text>
          </g>
        )}
        {show.bend && (
          <g>
            <text x={m.X(-2.2)} y={m.Y(6)} className="fill-blue" fontSize="12">{"f″ < 0, купол"}</text>
            <text x={m.X(3.1)} y={m.Y(8)} className="fill-green" fontSize="12">{"f″ > 0, чаша"}</text>
          </g>
        )}
        <path d={left.join(" ")} className="stroke-blue fill-none" strokeWidth="2.3" />
        <path d={right.join(" ")} className="stroke-blue fill-none" strokeWidth="2.3" />
        {show.ext && (
          <g>
            <circle cx={m.X(0)} cy={m.Y(0)} r="4.5" className="fill-green" />
            <text x={m.X(0) + 8} y={m.Y(0) - 8} className="fill-green" fontSize="12">max (0, 0)</text>
            <line x1={m.X(-0.8)} y1={m.Y(0)} x2={m.X(0.7)} y2={m.Y(0)} className="stroke-green" strokeWidth="1.4" />
            <circle cx={m.X(2)} cy={m.Y(4)} r="4.5" className="fill-rose" />
            <text x={m.X(2) + 8} y={m.Y(4) + 16} className="fill-rose" fontSize="12">min (2, 4)</text>
            <line x1={m.X(1.35)} y1={m.Y(4)} x2={m.X(2.7)} y2={m.Y(4)} className="stroke-rose" strokeWidth="1.4" />
          </g>
        )}
      </svg>
    </Frame>
  );
}

const registry: Record<string, () => ReactNode> = {
  gap: GapFigure,
  decimals: () => (
    <Plot
      fn={(x) => x}
      xmin={-0.2}
      xmax={1.2}
      ymin={-0.2}
      ymax={1.2}
      points={[
        { x: 0.2, y: 0.2, label: "0,1999… = 0,2000…" },
        { x: 0.5, y: 0.5, label: "1/2 = 0,5(0)" },
      ]}
      caption="Действительное число — бесконечная десятичная дробь. Период 9 не является новой точкой: 0,1999… и 0,2000… — одна и та же точка прямой. После замены периода 9 на период 0 запись единственна, и по ней сравнивают числа по первому различающемуся разряду."
    />
  ),
  sup: () => (
    <Plot
      fn={(x) => 1 - 1 / x}
      xmin={1}
      xmax={12}
      ymin={-0.1}
      ymax={1.25}
      slants={[{ k: 0, b: 1, label: "sup = 1" }]}
      points={[{ x: 2, y: 0.5, label: "1−1/n" }]}
      caption="Множество E = {1 − 1/n : n ∈ N} ограничено сверху, наибольшего элемента нет, но точная верхняя грань есть и равна 1. Она не обязана лежать в E. На лекции sup строится как элемент, разделяющий сечение «не верхние границы | верхние границы»."
    />
  ),
  eps: EpsilonDemo,
  squeeze: () => (
    <Plot
      fn={(x) => (Math.abs(x) < 1e-4 ? 1 : Math.sin(x) / x)}
      xmin={0.4}
      xmax={16}
      ymin={-0.3}
      ymax={1.15}
      slants={[{ k: 0, b: 0, label: "0" }]}
      caption="Два милиционера: −1/n ≤ (sin n)/n ≤ 1/n, края стремятся к 0, значит и середина стремится к 0. Строгое неравенство при переходе к пределу может стать равенством: 1/n < 2/n, оба предела равны 0."
    />
  ),
  mono: () => (
    <Plot
      fn={(x) => 1 - 1 / x}
      xmin={1}
      xmax={14}
      ymin={0}
      ymax={1.2}
      slants={[{ k: 0, b: 1, label: "sup" }]}
      caption="Теорема Вейерштрасса: неубывающая и ограниченная сверху последовательность сходится, и предел равен точной верхней грани множества значений. Угадывать предел заранее не нужно — его производит грань."
    />
  ),
  e: () => (
    <Frame caption="Число e зажато между возрастающей последовательностью yₙ = (1+1/n)ⁿ и убывающей zₙ = (1+1/n)^{n+1}. Уже y₁ = 2, а yₙ < 3, поэтому предел есть и лежит в (2, 3).">
      <svg viewBox="0 0 640 220" className="h-auto w-full">
        <text x="48" y="36" className="fill-green" fontSize="14">(1+1/n)ⁿ ↑ e</text>
        <text x="360" y="36" className="fill-rose" fontSize="14">(1+1/n)ⁿ⁺¹ ↓ e</text>
        <line x1="40" y1="120" x2="600" y2="120" className="stroke-ink" />
        <circle cx="320" cy="120" r="6" className="fill-blue" />
        <text x="320" y="108" textAnchor="middle" className="fill-blue" fontSize="13">e</text>
        <path d="M80 160 C 160 156 240 130 310 120" className="stroke-green fill-none" strokeWidth="2.2" />
        <path d="M560 70 C 480 74 400 100 330 120" className="stroke-rose fill-none" strokeWidth="2.2" />
      </svg>
    </Frame>
  ),
  nested: NestedFig,
  bw: () => (
    <Frame caption="Больцано–Вейерштрасс: ограниченная последовательность имеет сходящуюся подпоследовательность. Члены (−1)ⁿ прыгают между −1 и 1; чётная подпоследовательность постоянна и сходится. Сама последовательность не сходится — ограниченности мало для сходимости, нужен ещё критерий Коши или монотонность.">
      <svg viewBox="0 0 640 200" className="h-auto w-full">
        {Array.from({ length: 16 }, (_, i) => {
          const y = i % 2 === 0 ? 50 : 150;
          const even = i % 2 === 0;
          return (
            <circle key={i} cx={40 + i * 36} cy={y} r="5" className={even ? "fill-green" : "fill-blue"} />
          );
        })}
        <text x="40" y="30" className="fill-green" fontSize="12">чётные → 1</text>
        <text x="40" y="185" className="fill-blue" fontSize="12">нечётные → −1</text>
      </svg>
    </Frame>
  ),
  cauchy: () => (
    <Frame caption="Коши: последовательность сходится тогда и только тогда, когда хвост сам сжимается — для всякого ε найдётся N, после которого любые два члена отличаются меньше чем на ε. Гармонические суммы sₙ = 1 + 1/2 + … + 1/n не фундаментальны: s_{2n} − sₙ > 1/2.">
      <svg viewBox="0 0 640 180" className="h-auto w-full">
        <line x1="40" y1="90" x2="600" y2="90" className="stroke-ink" />
        <path d="M80 90 H 560" className="stroke-green-soft" strokeWidth="28" />
        <path d="M220 90 H 460" className="stroke-green" strokeWidth="10" strokeLinecap="round" opacity="0.5" />
        <circle cx="300" cy="90" r="4" className="fill-ink" />
        <circle cx="380" cy="90" r="4" className="fill-ink" />
        <text x="300" y="70" textAnchor="middle" className="fill-ink" fontSize="12">xₙ</text>
        <text x="380" y="120" textAnchor="middle" className="fill-ink" fontSize="12">xₘ</text>
        <text x="320" y="150" textAnchor="middle" className="fill-green" fontSize="13">{"|xₙ − xₘ| < ε"}</text>
      </svg>
    </Frame>
  ),
  infty: () => (
    <Plot
      fn={(x) => x * x}
      xmin={0.5}
      xmax={8}
      ymin={0}
      ymax={40}
      caption="Бесконечно большая: для любого E > 0 почти все члены лежат вне [−E, E]. Пример n² → +∞. Произведение бесконечно малой на бесконечно большую — неопределённость: n · (1/n) → 1, а n · (1/n²) → 0."
    />
  ),
  heine: () => (
    <Plot
      fn={(x) => (x === 0 ? 0 : x * Math.sin(1 / x))}
      xmin={-0.4}
      xmax={0.4}
      ymin={-0.4}
      ymax={0.4}
      caption="По Гейне lim_{x→a} f(x) = A означает: для любой последовательности xₙ → a, xₙ ≠ a, верно f(xₙ) → A. Здесь |x sin(1/x)| ≤ |x| → 0, поэтому предел в нуле равен 0, хотя функция бесконечно колеблется."
    />
  ),
  sinx: SinGeom,
  breaks: Breaks,
  ivt: () => (
    <Plot
      fn={(x) => x * x * x - x}
      xmin={-1.6}
      xmax={1.6}
      ymin={-1.2}
      ymax={1.2}
      slants={[{ k: 0, b: 0.3, label: "C" }]}
      caption="Теорема Коши о промежуточном значении: непрерывная на отрезке функция принимает каждое значение между f(a) и f(b). Следствие: если на концах знаки разные, внутри есть корень."
    />
  ),
  closed: () => (
    <Plot
      fn={(x) => (x - 0.3) * (x - 0.3) + 0.4}
      xmin={-1}
      xmax={2}
      ymin={0}
      ymax={3}
      points={[
        { x: -1, y: 2.09, label: "конец" },
        { x: 0.3, y: 0.4, label: "min" },
        { x: 2, y: 3.29, label: "max на отрезке" },
      ]}
      caption="Вейерштрасс: непрерывная на отрезке функция ограничена и достигает наибольшего и наименьшего значений. На интервале это уже неверно: 1/x на (0, 1] непрерывна, но не ограничена сверху? Нет, на (0,1] она ≥ 1 и не имеет наибольшего? Она не ограничена? 1/x на (0,1] уходит в +∞ при x→0+, значит не ограничена и максимума нет. На отрезке [0.2, 1] максимум есть."
    />
  ),
  inverse: () => (
    <Plot
      fn={(x) => Math.sin(x)}
      xmin={-1.6}
      xmax={1.6}
      ymin={-1.3}
      ymax={1.3}
      slants={[{ k: 1, b: 0, label: "y = x" }]}
      caption="Непрерывная строго монотонная функция на отрезке имеет непрерывную строго монотонную обратную. Графики симметричны относительно y = x. Если производная прямой не ноль, производная обратной — reciprocal: (arcsin)'(y) = 1/√(1−y²)."
    />
  ),
  uniform: () => (
    <Plot
      fn={(x) => 1 / x}
      xmin={0.08}
      xmax={1.1}
      ymin={0}
      ymax={12}
      caption="1/x на (0, 1] непрерывна в каждой точке, но не равномерно: можно взять пары 1/n и 1/(n+1), расстояние между аргументами → 0, а разность значений равна 1. На отрезке теорема Кантора запрещает такое: δ одно на всё множество."
    />
  ),
  tangent: () => (
    <Plot
      fn={(x) => x * x}
      xmin={-0.5}
      xmax={2.4}
      ymin={-0.5}
      ymax={5}
      slants={[{ k: 2, b: -1, label: "касательная y=2x−1" }]}
      points={[{ x: 1, y: 1, label: "(1, 1)" }]}
      caption="Геометрический смысл: f′(x₀) = tan φ — угловой коэффициент касательной, предела секущих. Для x² в точке 1: f′ = 2x = 2, касательная Y − 1 = 2(X − 1), то есть y = 2x − 1. Механически производная — мгновенная скорость."
    />
  ),
  diff: () => (
    <Plot
      fn={(x) => x * x}
      xmin={0.2}
      xmax={2.2}
      ymin={0}
      ymax={5}
      slants={[{ k: 2, b: -1, label: "dy" }]}
      points={[{ x: 1, y: 1, label: "x₀" }]}
      caption="Приращение Δy = dy + o(Δx). Дифференциал dy = f′(x₀) dx — приращение ординаты касательной. Для функции одной переменной дифференцируемость равносильна существованию конечной производной. Из неё следует непрерывность; |x| показывает, что обратно — нет."
    />
  ),
  cusp: () => (
    <Plot
      fn={(x) => Math.abs(x)}
      xmin={-2}
      xmax={2}
      ymin={-0.4}
      ymax={2.2}
      points={[{ x: 0, y: 0, label: "излом" }]}
      caption="Ферма требует горизонтальную касательную во внутреннем экстремуме, но только если производная существует. У |x| в нуле минимум, а односторонние производные равны −1 и +1: касательной нет, теорема не обещает f′ = 0. Ролль тоже молчит, если производной нет внутри."
    />
  ),
  mean: RolleLagrange,
  lhop: () => (
    <Plot
      fn={(x) => (Math.abs(x) < 1e-4 ? 1 : Math.sin(x) / x)}
      xmin={-8}
      xmax={8}
      ymin={-0.4}
      ymax={1.2}
      points={[{ x: 0, y: 1, label: "доопределение 1" }]}
      caption="Лопиталь для 0/0: если f и g → 0 и существует предел f′/g′, то он же есть предел f/g. Для sin x / x получаем cos x / 1 → 1. Это проверка, не замена геометрическому доказательству первого замечательного предела: Лопиталь сам опирается на производную синуса."
    />
  ),
  taylor: () => (
    <Frame caption="Многочлен Тейлора порядка n повторяет в точке значение функции и производные до n-й. Для sin x в нуле: x − x³/6. Чем выше порядок, тем дольше график полинома идёт вдоль синуса. Это и есть «наилучшее приближение» среди многочленов данной степени: разность есть o((x−x₀)ⁿ).">
      <TaylorSin />
    </Frame>
  ),
  mono2: () => (
    <Plot
      fn={(x) => x * x * x - 3 * x}
      xmin={-2.4}
      xmax={2.4}
      ymin={-3}
      ymax={3}
      points={[
        { x: -1, y: 2, label: "max" },
        { x: 1, y: -2, label: "min" },
      ]}
      caption="Критерий монотонности: если f′ ≥ 0 на интервале и f непрерывна, функция не убывает; если f′ > 0 всюду, она строго возрастает. Здесь f(x) = x³ − 3x, f′ = 3(x² − 1). Возрастание на (−∞, −1] и [1, ∞), убывание на [−1, 1]. Необходимое условие внутреннего экстремума: f′ = 0 или производной нет."
    />
  ),
  ext1: () => (
    <Plot
      fn={(x) => x * x * x - 3 * x}
      xmin={-2.4}
      xmax={2.4}
      ymin={-3}
      ymax={3}
      points={[
        { x: -1, y: 2, label: "f′: + → −" },
        { x: 1, y: -2, label: "f′: − → +" },
      ]}
      caption="Первое достаточное условие: если f′ меняет знак с «+» на «−», это локальный максимум; с «−» на «+» — минимум. Если знак не меняется (как у x³ в нуле, f′ = 3x² ≥ 0), экстремума нет, хотя f′(0) = 0."
    />
  ),
  extn: () => (
    <Frame caption="Высшие производные. x⁴: первая ненулевая после нулевой f′ — чётного порядка и положительна, это минимум. x³: порядок 3 нечётный, экстремума нет, есть перегиб. Правило: f′(x₀)=…=f^{(n−1)}(x₀)=0, f^{(n)}(x₀)≠0. Чётное n — экстремум (знак как у этой производной), нечётное — перегиб, не экстремум.">
      <svg viewBox="0 0 640 240" className="h-auto w-full">
        <path d="M40 180 C 100 180 120 40 180 40 C 240 40 260 180 320 180" className="stroke-blue fill-none" strokeWidth="2.2" />
        <text x="140" y="210" className="fill-ink" fontSize="13">x⁴, min</text>
        <path d="M360 120 C 420 40 460 200 560 40" className="stroke-rose fill-none" strokeWidth="2.2" />
        <text x="430" y="210" className="fill-ink" fontSize="13">x³, перегиб, не экстремум</text>
      </svg>
    </Frame>
  ),
  convex: ConvexPair,
  inflect: () => (
    <Plot
      fn={(x) => x * x * x}
      xmin={-1.6}
      xmax={1.6}
      ymin={-3}
      ymax={3}
      slants={[{ k: 0, b: 0, label: "касательная" }]}
      points={[{ x: 0, y: 0, label: "перегиб" }]}
      caption="Перегиб x³ в нуле: касательная y = 0 пересекает график, слева график ниже, справа выше. Необходимое условие, если f″ существует: f″(x₀) = 0. Достаточно смены знака f″. У x⁴ вторая производная в нуле ноль, но знак не меняется — перегиба нет."
    />
  ),
  asym: () => (
    <Plot
      fn={(x) => x + 1 / x}
      xmin={-4}
      xmax={4}
      ymin={-6}
      ymax={6}
      breaks={[0]}
      vlines={[{ x: 0, label: "x = 0" }]}
      slants={[
        { k: 1, b: 0, label: "y = x" },
      ]}
      caption="Асимптоты f(x) = x + 1/x. Вертикаль x = 0, потому что предел бесконечен. Наклонная: k = lim f(x)/x = 1, b = lim (f(x) − x) = 0, прямая y = x. Горизонтальная — частный случай k = 0."
    />
  ),
  scheme: SchemeLab,
};

function TaylorSin() {
  const m = useMap(-4.2, 4.2, -2, 2, 640, 260, 28);
  const sinP = pathOf(Math.sin, -4.2, 4.2, -2, 2, m.X, m.Y);
  const p1 = pathOf((x) => x, -1.6, 1.6, -2, 2, m.X, m.Y);
  const p3 = pathOf((x) => x - (x * x * x) / 6, -3.2, 3.2, -2, 2, m.X, m.Y);
  return (
    <svg viewBox={`0 0 ${m.w} ${m.h}`} className="h-auto w-full">
      <Axes {...m} />
      <path d={sinP.join(" ")} className="stroke-ink fill-none" strokeWidth="2" />
      <path d={p1.join(" ")} className="stroke-amber fill-none" strokeWidth="1.6" />
      <path d={p3.join(" ")} className="stroke-green fill-none" strokeWidth="1.8" />
      <text x="40" y="24" className="fill-ink" fontSize="12">sin x</text>
      <text x="110" y="24" className="fill-amber" fontSize="12">x</text>
      <text x="150" y="24" className="fill-green" fontSize="12">x − x³/6</text>
    </svg>
  );
}

export function TicketFigure({ id }: { id: string }) {
  const C = registry[id];
  if (!C) return null;
  return <C />;
}
