import { useEffect, useMemo, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Menu, Search, X } from "lucide-react";
import { getTickets, sections, type Ticket } from "@/data/tickets";
import { lessons } from "@/data/seminar";
import { Markdown, RichText } from "@/components/prose";
import { TicketFigure } from "@/components/figures";
import { Callout, SeminarHome, SeminarLesson } from "@/components/seminar";
import { NotesPanel, NotesSidebar } from "@/components/notes-panel";
import { DrillPanel, DrillSidebar } from "@/components/drill-panel";
import { chapters } from "@/data/conspect";
import { getDrillCards, shuffleCards, type DrillCard } from "@/data/drill";
import {
  TaskArticle,
  TaskCatalog,
  TaskSidebar,
  allTasks,
  flatForNav,
  taskById,
} from "@/components/tasks-panel";

const TICKET_KEY = "matan-semenov-studied";
const LESSON_KEY = "matan-seminar-read";
const TASK_KEY = "matan-tasks-read";

function readNums(key: string, max: number): number[] {
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? (JSON.parse(raw) as number[]) : [];
    return Array.isArray(arr) ? arr.filter((n) => n >= 1 && n <= max) : [];
  } catch {
    return [];
  }
}

function readIds(key: string): string[] {
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? (JSON.parse(raw) as unknown[]) : [];
    return Array.isArray(arr) ? arr.filter((n): n is string => typeof n === "string") : [];
  } catch {
    return [];
  }
}

const DRILL_KEY = "matan-drill-known";

type Mode = "seminar" | "tickets" | "tasks" | "notes" | "drill";

function parseHash(): { mode: Mode; n: number; taskId: string } {
  if (typeof window === "undefined") return { mode: "tickets", n: 0, taskId: "" };
  let h = window.location.hash.replace(/^#/, "");
  try {
    h = decodeURIComponent(h);
  } catch {
    /* keep raw hash */
  }
  if (h === "drill") return { mode: "drill", n: 0, taskId: "" };
  if (h === "notes" || h === "c0") return { mode: "notes", n: 0, taskId: "" };
  if (h.startsWith("c")) {
    const n = Number(h.slice(1));
    return { mode: "notes", n: n >= 1 && n <= chapters.length ? n : 0, taskId: "" };
  }
  if (h === "tasks") return { mode: "tasks", n: 0, taskId: "" };
  if (h.startsWith("k") && h.length > 1) {
    const taskId = h.slice(1);
    return { mode: "tasks", n: 0, taskId: taskById(taskId) ? taskId : "" };
  }
  if (h === "home" || h === "s0") return { mode: "seminar", n: 0, taskId: "" };
  if (h.startsWith("s")) {
    const n = Number(h.slice(1));
    return { mode: "seminar", n: n >= 1 && n <= lessons.length ? n : 0, taskId: "" };
  }
  if (h === "" || h === "tickets") return { mode: "tickets", n: 0, taskId: "" };
  const n = Number(h);
  if (n >= 1 && n <= 50) return { mode: "tickets", n, taskId: "" };
  return { mode: "tickets", n: 0, taskId: "" };
}

export function StudyApp() {
  const tickets = useMemo(() => getTickets(), []);
  const [mode, setMode] = useState<Mode>("tickets");
  const [n, setN] = useState(0);
  const [lessonId, setLessonId] = useState(0);
  const [taskId, setTaskId] = useState("");
  const [noteId, setNoteId] = useState(0);
  const [deck, setDeck] = useState<DrillCard[]>([]);
  const [di, setDi] = useState(0);
  const [knownDrill, setKnownDrill] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [nav, setNav] = useState(false);
  const [studied, setStudied] = useState<number[]>([]);
  const [readLessons, setReadLessons] = useState<number[]>([]);
  const [readTasks, setReadTasks] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const next = parseHash();
    setMode(next.mode);
    if (next.mode === "tickets") setN(next.n);
    else if (next.mode === "seminar") setLessonId(next.n);
    else if (next.mode === "tasks") setTaskId(next.taskId);
    else if (next.mode === "notes") setNoteId(next.n);
    setStudied(readNums(TICKET_KEY, 50));
    setReadLessons(readNums(LESSON_KEY, lessons.length));
    setReadTasks(readIds(TASK_KEY));
    setKnownDrill(readIds(DRILL_KEY));
    setReady(true);
    const onHash = () => {
      const next = parseHash();
      setMode(next.mode);
      if (next.mode === "tickets") setN(next.n);
      else if (next.mode === "seminar") setLessonId(next.n);
      else if (next.mode === "tasks") setTaskId(next.taskId);
      else if (next.mode === "notes") setNoteId(next.n);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const want =
      mode === "tickets"
        ? n === 0
          ? "tickets"
          : String(n)
        : mode === "seminar"
          ? lessonId === 0
            ? "home"
            : `s${lessonId}`
          : mode === "notes"
            ? noteId === 0
              ? "notes"
              : `c${noteId}`
            : mode === "drill"
              ? "drill"
            : taskId
              ? `k${taskId}`
              : "tasks";
    const current = (() => {
      try {
        return decodeURIComponent(window.location.hash.replace(/^#/, ""));
      } catch {
        return window.location.hash.replace(/^#/, "");
      }
    })();
    if (current !== want) history.replaceState(null, "", `#${want}`);
    document.getElementById("ticket-top")?.scrollIntoView({ block: "start" });
  }, [n, lessonId, taskId, noteId, di, mode, ready]);

  const goTicket = (k: number) => {
    setMode("tickets");
    setN(Math.min(50, Math.max(0, k)));
    setNav(false);
  };

  const goLesson = (k: number) => {
    setMode("seminar");
    setLessonId(k);
    setNav(false);
  };

  const goTask = (id: string) => {
    setMode("tasks");
    setTaskId(id);
    setNav(false);
  };

  const goNotes = (id = 0) => {
    setMode("notes");
    setNoteId(id);
    setNav(false);
  };

  const goDrill = () => {
    setMode("drill");
    setNav(false);
  };

  const reshuffle = () => {
    setDeck(shuffleCards(getDrillCards()));
    setDi(0);
  };

  useEffect(() => {
    if (mode !== "drill") return;
    setDeck(shuffleCards(getDrillCards()));
    setDi(0);
  }, [mode]);

  const toggleTicket = (k: number) => {
    setStudied((prev) => {
      const next = prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k];
      localStorage.setItem(TICKET_KEY, JSON.stringify(next));
      return next;
    });
  };

  const toggleLesson = (k: number) => {
    setReadLessons((prev) => {
      const next = prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k];
      localStorage.setItem(LESSON_KEY, JSON.stringify(next));
      return next;
    });
  };

  const toggleDrill = (id: string) => {
    setKnownDrill((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem(DRILL_KEY, JSON.stringify(next));
      return next;
    });
  };

  const toggleTask = (id: string) => {
    setReadTasks((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      localStorage.setItem(TASK_KEY, JSON.stringify(next));
      return next;
    });
  };

  const query = q.trim().toLowerCase();
  const visibleTickets = tickets.filter((t) => {
    if (!query || mode !== "tickets") return mode !== "tickets" ? false : true;
    return (
      String(t.n) === query ||
      t.title.toLowerCase().includes(query) ||
      t.section.toLowerCase().includes(query) ||
      t.body.toLowerCase().includes(query)
    );
  });
  const visibleLessons = lessons.filter((l) => {
    if (mode !== "seminar") return false;
    if (!query) return true;
    const blob = `${l.title} ${l.part} ${l.why} ${l.lecture} ${l.example}`.toLowerCase();
    return String(l.id) === query || blob.includes(query);
  });

  const ticket = tickets.find((t) => t.n === n) ?? tickets[0];
  const lesson = lessons.find((l) => l.id === lessonId) ?? null;
  const task = taskId ? taskById(taskId) : undefined;
  const requiredTasks = allTasks.filter((t) => t.required);
  const done =
    mode === "tickets"
      ? studied.length
      : mode === "seminar"
        ? readLessons.length
        : mode === "tasks"
          ? requiredTasks.filter((t) => readTasks.includes(t.id)).length
          : mode === "drill"
            ? knownDrill.length
            : noteId;
  const total =
    mode === "tickets"
      ? 50
      : mode === "seminar"
        ? lessons.length
        : mode === "tasks"
          ? requiredTasks.length
          : mode === "drill"
            ? Math.max(deck.length, 1)
            : chapters.length;
  const progressLabel =
    mode === "tickets"
      ? `билеты ${done} из ${total}`
      : mode === "seminar"
        ? `темы ${done} из ${total}`
        : mode === "tasks"
          ? `обязательные ${done} из ${total}`
          : mode === "drill"
            ? `помню ${done} из ${deck.length}`
            : noteId === 0
              ? "конспект"
              : `тема ${noteId} из ${chapters.length}`;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-paper/95 backdrop-blur">
        <div className="flex items-center gap-3 px-3 py-3 lg:px-6">
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-xl border border-line bg-chalk lg:hidden"
            onClick={() => setNav(true)}
            aria-label="Список тем"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">
            <p className="font-sans text-xs font-semibold tracking-wide text-green uppercase">
              Семёнов · Хорошилова · 1 семестр
            </p>
            <h1 className="truncate font-serif text-xl font-semibold text-ink">Матанализ к экзамену</h1>
          </div>
          <p className="hidden font-sans text-sm text-muted sm:block">
            {progressLabel}
          </p>
        </div>
        <div className="flex gap-2 overflow-x-auto px-3 pb-2 lg:px-6">
          <Tab active={mode === "tickets"} onClick={() => goTicket(n)}>
            Билеты
          </Tab>
          <Tab active={mode === "seminar"} onClick={() => goLesson(lessonId)}>
            Семинар
          </Tab>
          <Tab active={mode === "tasks"} onClick={() => goTask(taskId)}>
            Задачи
          </Tab>
          <Tab active={mode === "notes"} onClick={() => goNotes(noteId)}>
            Конспект
          </Tab>
          <Tab active={mode === "drill"} onClick={goDrill}>
            Заучивание
          </Tab>
        </div>
          <div className="h-1 bg-paper-2">
            <div
              className="h-1 bg-green"
              style={{ width: `${(done / Math.max(total, 1)) * 100}%` }}
            />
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
                placeholder={
                  mode === "tickets"
                    ? "Билет, термин, теорема"
                    : mode === "seminar"
                      ? "Тема, термин, теорема"
                      : mode === "tasks"
                        ? "Номер, условие, тема"
                        : mode === "drill"
                          ? "Формулировка, теорема"
                          : "Тема конспекта"
                }
                className="h-11 w-full bg-transparent font-sans text-base text-ink outline-none placeholder:text-muted"
                aria-label="Поиск"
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
            {mode === "seminar" ? (
              <>
                <button
                  type="button"
                  onClick={() => goLesson(0)}
                  className={
                    lessonId === 0
                      ? "mt-2 w-full rounded-xl bg-green-soft px-3 py-2 text-left font-sans text-sm"
                      : "mt-2 w-full rounded-xl px-3 py-2 text-left font-sans text-sm hover:bg-chalk"
                  }
                >
                  Все темы
                </button>
                {groupLessons(visibleLessons).map(([part, group]) => (
                  <div key={part} className="mt-3">
                    <p className="px-2 font-sans text-xs font-semibold tracking-wide text-muted uppercase">
                      {part}
                    </p>
                    <ul className="mt-1">
                      {group.map((l) => (
                        <li key={l.id}>
                          <button
                            type="button"
                            onClick={() => goLesson(l.id)}
                            className={
                              l.id === lessonId
                                ? "flex w-full items-start gap-2 rounded-xl bg-green-soft px-2 py-2 text-left"
                                : "flex w-full items-start gap-2 rounded-xl px-2 py-2 text-left hover:bg-chalk"
                            }
                          >
                            <span
                              className={
                                readLessons.includes(l.id)
                                  ? "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-green font-sans text-sm text-chalk"
                                  : "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line bg-chalk font-sans text-sm text-ink"
                              }
                            >
                              {readLessons.includes(l.id) ? <Check className="h-4 w-4" /> : l.id}
                            </span>
                            <span className="font-sans text-sm leading-snug text-ink">{l.title}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </>
            ) : mode === "tasks" ? (
              <TaskSidebar query={q} taskId={taskId} read={readTasks} onOpen={goTask} />
            ) : mode === "notes" ? (
              <NotesSidebar chapter={noteId} query={q} onOpen={goNotes} />
            ) : mode === "drill" ? (
              <DrillSidebar cards={deck} index={di} known={knownDrill} query={q} onOpen={(i) => { setDi(i); setNav(false); }} />
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => goTicket(0)}
                  className={
                    n === 0
                      ? "mt-2 w-full rounded-xl bg-green-soft px-3 py-2 text-left font-sans text-sm"
                      : "mt-2 w-full rounded-xl px-3 py-2 text-left font-sans text-sm hover:bg-chalk"
                  }
                >
                  Все билеты
                </button>
                {sections.map(([a, b, title]) => {
                const group = visibleTickets.filter((t) => t.n >= a && t.n <= b);
                if (!group.length) return null;
                return (
                  <div key={title} className="mt-3">
                    <p className="px-2 font-sans text-xs font-semibold tracking-wide text-muted uppercase">
                      {title}
                    </p>
                    <ul className="mt-1">
                      {group.map((t) => {
                        const active = n > 0 && t.n === n;
                        const know = studied.includes(t.n);
                        return (
                          <li key={t.n}>
                            <button
                              type="button"
                              onClick={() => goTicket(t.n)}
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
              </>
            )}
            {mode === "seminar" && query && !visibleLessons.length && (
              <p className="px-2 py-6 font-sans text-sm text-muted">Ничего не нашлось.</p>
            )}
            {mode === "tickets" && !visibleTickets.length && (
              <p className="px-2 py-6 font-sans text-sm text-muted">Ничего не нашлось.</p>
            )}
          </nav>
        </aside>

        <main id="ticket-top" className="mx-auto w-full max-w-3xl scroll-mt-36 px-4 py-6 pb-28 lg:px-8">
          {mode === "seminar" && !lesson && (
            <SeminarHome onOpen={goLesson} done={readLessons} />
          )}
          {mode === "seminar" && lesson && (
            <SeminarLesson
              lesson={lesson}
              known={readLessons.includes(lesson.id)}
              onToggle={() => toggleLesson(lesson.id)}
              onTicket={goTicket}
            />
          )}
          {mode === "notes" && <NotesPanel chapter={noteId} onOpen={goNotes} />}
          {mode === "drill" && (
            <DrillPanel
              cards={deck}
              index={di}
              known={knownDrill}
              onToggle={toggleDrill}
              onShuffle={reshuffle}
            />
          )}
          {mode === "tasks" && !task && (
            <TaskCatalog query={q} read={readTasks} onOpen={goTask} />
          )}
          {mode === "tasks" && task && (
            <TaskArticle
              task={task}
              known={readTasks.includes(task.id)}
              onToggle={() => toggleTask(task.id)}
            />
          )}
          {mode === "tickets" && n === 0 && (
            <TicketHome
              tickets={visibleTickets}
              studied={studied}
              onOpen={goTicket}
            />
          )}
          {mode === "tickets" && n > 0 && (
            <>
              <p className="font-sans text-sm text-blue">{ticket.section}</p>
              <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">
                {ticket.n}. {ticket.title}
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => toggleTicket(ticket.n)}
                  className={
                    studied.includes(ticket.n)
                      ? "rounded-full bg-green px-4 py-2 font-sans text-sm text-chalk"
                      : "rounded-full border border-line bg-chalk px-4 py-2 font-sans text-sm text-ink"
                  }
                >
                  {studied.includes(ticket.n) ? "Отмечен как сданный" : "Отметить, что могу рассказать"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const hit = lessons.find((l) => l.tickets.includes(ticket.n));
                    if (hit) goLesson(hit.id);
                  }}
                  className="rounded-full border border-line bg-paper px-4 py-2 font-sans text-sm text-ink"
                >
                  Открыть тему семинара
                </button>
              </div>
              <Callout tone="amber" kicker="Своими словами">
                <RichText text={ticket.extra.plain} />
              </Callout>
              {ticket.extra.lecture && (
                <Callout tone="green" kicker="Как на лекции Семёнова">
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
                <div className="readable mt-2 text-lg leading-relaxed">
                  <Markdown source={ticket.body} />
                </div>
              </section>
              <Callout tone="chalk" kicker="Пример, который стоит досказать">
                <RichText text={ticket.extra.example} />
              </Callout>
              <p className="mt-8 font-sans text-sm leading-relaxed text-muted">
                Полный ответ билета держится на тетради «мат анализ(лекция)». Семинар рядом
                пересказывает ту же тему языком задачника Хорошиловой: приём, пример, ошибка.
              </p>
            </>
          )}
        </main>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-3 py-2">
          <button
            type="button"
            onClick={() => {
              if (mode === "tickets") goTicket(n === 0 ? 0 : ticket.n - 1);
              else if (mode === "seminar") goLesson(Math.max(0, (lesson?.id ?? 1) - 1));
              else if (mode === "notes") goNotes(Math.max(0, noteId - 1));
              else if (mode === "drill") setDi((i) => Math.max(0, i - 1));
              else if (mode === "tasks") {
                const list = flatForNav(q, taskId);
                const i = list.findIndex((t) => t.id === taskId);
                if (i <= 0) goTask("");
                else goTask(list[i - 1].id);
              }
            }}
            disabled={
              mode === "tickets"
                ? n === 0
                : mode === "seminar"
                  ? lessonId === 0
                  : mode === "notes"
                    ? noteId === 0
                    : mode === "drill"
                      ? di === 0
                      : taskId === ""
            }
            className="inline-flex h-11 items-center gap-1 rounded-xl border border-line bg-chalk px-3 font-sans text-sm disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            назад
          </button>
          <span className="min-w-0 truncate text-center font-sans text-sm text-muted">
            {mode === "tickets"
              ? n === 0
                ? "все 50"
                : `${ticket.n} / 50`
              : mode === "seminar"
                ? lesson
                  ? `${lesson.id} / ${lessons.length}`
                  : "темы"
                : mode === "notes"
                  ? noteId === 0
                    ? "оглавление"
                    : `${noteId} / ${chapters.length}`
                  : mode === "drill"
                    ? deck.length
                      ? `${di + 1} / ${deck.length}`
                      : "…"
                  : taskId
                    ? `${flatForNav(q, taskId).findIndex((t) => t.id === taskId) + 1} / ${flatForNav(q, taskId).length}`
                    : `все ${allTasks.length}`}
          </span>
          <button
            type="button"
            onClick={() => {
              if (mode === "tickets") goTicket(n === 0 ? 1 : ticket.n + 1);
              else if (mode === "seminar") goLesson(Math.min(lessons.length, (lesson?.id ?? 0) + 1));
              else if (mode === "notes") goNotes(Math.min(chapters.length, noteId + 1));
              else if (mode === "drill") setDi((i) => Math.min(deck.length - 1, i + 1));
              else if (mode === "tasks") {
                const list = flatForNav(q, taskId);
                const i = list.findIndex((t) => t.id === taskId);
                if (i < 0) goTask(list[0]?.id ?? "");
                else if (i < list.length - 1) goTask(list[i + 1].id);
              }
            }}
            disabled={
              mode === "tickets"
                ? n === 50
                : mode === "seminar"
                  ? lessonId === lessons.length
                  : mode === "notes"
                    ? noteId === chapters.length
                    : mode === "drill"
                      ? deck.length === 0 || di >= deck.length - 1
                      : (() => {
                          const list = flatForNav(q, taskId);
                          const i = list.findIndex((t) => t.id === taskId);
                          return i === list.length - 1;
                        })()
            }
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

function Tab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "shrink-0 whitespace-nowrap rounded-full bg-ink px-4 py-2 font-sans text-sm text-chalk"
          : "shrink-0 whitespace-nowrap rounded-full border border-line bg-chalk px-4 py-2 font-sans text-sm text-ink"
      }
    >
      {children}
    </button>
  );
}

function TicketHome({
  tickets,
  studied,
  onOpen,
}: {
  tickets: Ticket[];
  studied: number[];
  onOpen: (n: number) => void;
}) {
  return (
    <div>
      <p className="font-sans text-sm text-blue">Семёнов · 1 семестр · 50 вопросов</p>
      <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">Билеты к экзамену</h2>
      <p className="mt-3 text-lg leading-relaxed">
        Каждый билет: своими словами, формулировка с лекции, каркас устного ответа, график,
        доказательство и пример. Зелёным отмечены термины, синим — имена теорем.
      </p>
      {sections.map(([a, b, title]) => {
        const group = tickets.filter((t) => t.n >= a && t.n <= b);
        if (!group.length) return null;
        return (
          <section key={title} className="mt-8">
            <h3 className="font-sans text-xs font-semibold tracking-wide text-muted uppercase">{title}</h3>
            <ul className="mt-2 space-y-2">
              {group.map((t) => (
                <li key={t.n}>
                  <button
                    type="button"
                    onClick={() => onOpen(t.n)}
                    className="flex w-full items-start gap-3 rounded-xl border border-line bg-chalk px-3 py-3 text-left hover:border-green"
                  >
                    <span
                      className={
                        studied.includes(t.n)
                          ? "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green font-sans text-sm text-chalk"
                          : "grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper font-sans text-sm"
                      }
                    >
                      {studied.includes(t.n) ? <Check className="h-4 w-4" /> : t.n}
                    </span>
                    <span className="font-serif text-lg leading-snug text-ink">{t.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function groupLessons(list: typeof lessons) {
  const order: string[] = [];
  const map = new Map<string, typeof lessons>();
  for (const l of list) {
    if (!map.has(l.part)) {
      map.set(l.part, []);
      order.push(l.part);
    }
    map.get(l.part)!.push(l);
  }
  return order.map((part) => [part, map.get(part)!] as const);
}
