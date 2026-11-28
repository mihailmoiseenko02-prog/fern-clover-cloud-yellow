import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight, Menu, Search, X } from "lucide-react";
import { getTickets, sections } from "@/data/tickets";
import { Markdown, RichText } from "@/components/prose";
import { TicketFigure } from "@/components/figures";

const STORAGE = "matan-semenov-studied";

function readStudied(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE);
    const arr = raw ? (JSON.parse(raw) as number[]) : [];
    return Array.isArray(arr) ? arr.filter((n) => n >= 1 && n <= 50) : [];
  } catch {
    return [];
  }
}

export function StudyApp() {
  const tickets = useMemo(() => getTickets(), []);
  const [n, setN] = useState(1);
  const [q, setQ] = useState("");
  const [nav, setNav] = useState(false);
  const [studied, setStudied] = useState<number[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const fromHash = Number(location.hash.replace("#", ""));
    if (fromHash >= 1 && fromHash <= 50) setN(fromHash);
    setStudied(readStudied());
    setReady(true);
    const onHash = () => {
      const v = Number(location.hash.replace("#", ""));
      if (v >= 1 && v <= 50) setN(v);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (location.hash !== `#${n}`) history.replaceState(null, "", `#${n}`);
    const el = document.getElementById("ticket-top");
    el?.scrollIntoView({ block: "start" });
  }, [n, ready]);

  const go = (k: number) => {
    const next = Math.min(50, Math.max(1, k));
    setN(next);
    setNav(false);
  };

  const toggle = (k: number) => {
    setStudied((prev) => {
      const has = prev.includes(k);
      const next = has ? prev.filter((x) => x !== k) : [...prev, k];
      localStorage.setItem(STORAGE, JSON.stringify(next));
      return next;
    });
  };

  const query = q.trim().toLowerCase();
  const visible = tickets.filter((t) => {
    if (!query) return true;
    return (
      String(t.n) === query ||
      t.title.toLowerCase().includes(query) ||
      t.section.toLowerCase().includes(query) ||
      t.body.toLowerCase().includes(query)
    );
  });

  const ticket = tickets.find((t) => t.n === n) ?? tickets[0];
  const done = studied.length;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-3 lg:px-6">
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-chalk lg:hidden"
            onClick={() => setNav(true)}
            aria-label="Список билетов"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="font-sans text-xs font-semibold tracking-wide text-green uppercase">
              Семенов · прикладная математика · 1 семестр
            </p>
            <h1 className="truncate font-serif text-xl font-semibold text-ink">Матанализ: билеты</h1>
          </div>
          <p className="hidden font-sans text-sm text-muted sm:block">
            сдано {done} из 50
          </p>
        </div>
        <div className="h-1 bg-paper-2">
          <div className="h-1 bg-green" style={{ width: `${(done / 50) * 100}%` }} />
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside
          className={
            nav
              ? "fixed inset-0 z-40 flex flex-col bg-paper lg:static lg:z-auto"
              : "hidden lg:flex lg:max-h-screen lg:flex-col lg:sticky lg:top-0 lg:overflow-y-auto"
          }
        >
          <div className="flex items-center gap-2 border-b border-line p-3 lg:border-0">
            <div className="flex flex-1 items-center gap-2 rounded-xl border border-line bg-chalk px-3">
              <Search className="h-4 w-4 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Билет, термин, теорема"
                className="h-11 w-full bg-transparent font-sans text-base text-ink outline-none placeholder:text-muted"
                aria-label="Поиск по билетам"
              />
            </div>
            <button
              type="button"
              className="grid h-11 w-11 place-items-center rounded-xl border border-line lg:hidden"
              onClick={() => setNav(false)}
              aria-label="Закрыть список"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <nav className="flex-1 overflow-y-auto px-2 pb-6">
            {sections.map(([a, b, title]) => {
              const group = visible.filter((t) => t.n >= a && t.n <= b);
              if (!group.length) return null;
              return (
                <div key={title} className="mt-3">
                  <p className="px-2 font-sans text-xs font-semibold tracking-wide text-muted uppercase">
                    {title}
                  </p>
                  <ul className="mt-1">
                    {group.map((t) => {
                      const active = t.n === ticket.n;
                      const know = studied.includes(t.n);
                      return (
                        <li key={t.n}>
                          <button
                            type="button"
                            onClick={() => go(t.n)}
                            className={
                              active
                                ? "flex w-full items-start gap-2 rounded-xl bg-green-soft px-2 py-2 text-left"
                                : "flex w-full items-start gap-2 rounded-xl px-2 py-2 text-left hover:bg-chalk"
                            }
                          >
                            <span
                              className={
                                know
                                  ? "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-green font-sans text-sm text-chalk"
                                  : "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line bg-chalk font-sans text-sm text-ink"
                              }
                            >
                              {know ? <Check className="h-4 w-4" /> : t.n}
                            </span>
                            <span className="font-sans text-sm leading-snug text-ink">{t.title}</span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
            {!visible.length && (
              <p className="px-2 py-6 font-sans text-sm text-muted">Ничего не нашлось. Сбросьте запрос.</p>
            )}
          </nav>
        </aside>

        <main id="ticket-top" className="mx-auto w-full max-w-3xl px-4 py-6 pb-28 lg:px-8">
          <p className="font-sans text-sm text-blue">{ticket.section}</p>
          <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">
            {ticket.n}. {ticket.title}
          </h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => toggle(ticket.n)}
              className={
                studied.includes(ticket.n)
                  ? "rounded-full bg-green px-4 py-2 font-sans text-sm text-chalk"
                  : "rounded-full border border-line bg-chalk px-4 py-2 font-sans text-sm text-ink"
              }
            >
              {studied.includes(ticket.n) ? "Отмечен как сданный" : "Отметить, что могу рассказать"}
            </button>
          </div>

          <Callout tone="amber" kicker="Своими словами">
            <RichText text={ticket.extra.plain} />
          </Callout>
          {ticket.extra.lecture && (
            <Callout tone="green" kicker="Как на лекции Семенова">
              <RichText text={ticket.extra.lecture} />
            </Callout>
          )}
          <Callout tone="blue" kicker="Каркас устного ответа">
            <RichText text={ticket.extra.oral} />
          </Callout>

          <TicketFigure id={ticket.extra.figure} />

          <section className="mt-6">
            <h3 className="font-sans text-xs font-semibold tracking-wide text-muted uppercase">
              Определения, теоремы, доказательства
            </h3>
            <div className="mt-2 text-lg leading-relaxed">
              <Markdown source={ticket.body} />
            </div>
          </section>

          <Callout tone="chalk" kicker="Пример, который стоит досказать">
            <RichText text={ticket.extra.example} />
          </Callout>

          <p className="mt-8 font-sans text-sm leading-relaxed text-muted">
            Основа — лекционная тетрадь «мат анализ(лекция)» (аксиомы, б.м., Вейерштрасс, e через
            Бернулли, Гейне и Коши, первый замечательный предел, касательная, плотность стержня,
            Лопиталь, начало Тейлора). Формулировки дополнены Ильиным–Позняком, Хорошиловой,
            Аксёновым и Фихтенгольцем там, где в тетради доказательство короче билета.
          </p>
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-3 py-2">
          <button
            type="button"
            onClick={() => go(ticket.n - 1)}
            disabled={ticket.n === 1}
            className="inline-flex h-11 items-center gap-1 rounded-xl border border-line bg-chalk px-3 font-sans text-sm disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            назад
          </button>
          <span className="font-sans text-sm text-muted">
            {ticket.n} / 50
          </span>
          <button
            type="button"
            onClick={() => go(ticket.n + 1)}
            disabled={ticket.n === 50}
            className="inline-flex h-11 items-center gap-1 rounded-xl bg-ink px-3 font-sans text-sm text-chalk disabled:opacity-40"
          >
            дальше
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

function Callout({
  tone,
  kicker,
  children,
}: {
  tone: "amber" | "green" | "blue" | "chalk";
  kicker: string;
  children: ReactNode;
}) {
  const skin =
    tone === "amber"
      ? "border-amber bg-amber-soft"
      : tone === "green"
        ? "border-green bg-green-soft"
        : tone === "blue"
          ? "border-blue bg-blue-soft"
          : "border-line bg-chalk";
  const label =
    tone === "amber" ? "text-amber" : tone === "green" ? "text-green" : tone === "blue" ? "text-blue" : "text-muted";
  return (
    <section className={`mt-4 rounded-xl border-l-4 px-4 py-3 ${skin}`}>
      <p className={`font-sans text-xs font-semibold tracking-wide uppercase ${label}`}>{kicker}</p>
      <div className="mt-1 text-base leading-relaxed">{children}</div>
    </section>
  );
}
