import type { ReactNode } from "react";
import { lessons, type Lesson } from "@/data/seminar";
import { RichText } from "@/components/prose";
import { TicketFigure } from "@/components/figures";

export function SeminarHome({
  onOpen,
  done,
}: {
  onOpen: (id: number) => void;
  done: number[];
}) {
  const parts = [...new Set(lessons.map((l) => l.part))];
  return (
    <div>
      <p className="font-sans text-sm text-blue">Второй конспект · Хорошилова и лекции</p>
      <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">
        Семинар к экзамену
      </h2>
      <p className="mt-3 text-lg leading-relaxed">
        Двенадцать тем на весь первый семестр. В каждой: зачем это нужно, как
        рассказывают на семинаре по Хорошиловой, как это звучало у Семёнова,
        короткое доказательство, пример и типичная ошибка. Билеты никуда не
        делись — из темы можно перейти к полному ответу.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <Note k="Опора" v="Тетрадь «мат анализ(лекция)»" />
        <Note k="Метод" v="Курс семинаров Хорошиловой" />
        <Note k="Проверка" v="50 вопросов, лист 2024" />
      </div>
      {parts.map((part) => (
        <section key={part} className="mt-8">
          <h3 className="font-sans text-xs font-semibold tracking-wide text-muted uppercase">
            {part}
          </h3>
          <ul className="mt-2 space-y-2">
            {lessons
              .filter((l) => l.part === part)
              .map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(l.id)}
                    className="flex w-full items-start gap-3 rounded-xl border border-line bg-chalk px-3 py-3 text-left hover:border-green"
                  >
                    <span
                      className={
                        done.includes(l.id)
                          ? "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green font-sans text-sm text-chalk"
                          : "grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper font-sans text-sm"
                      }
                    >
                      {l.id}
                    </span>
                    <span>
                      <span className="block font-serif text-lg leading-snug text-ink">{l.title}</span>
                      <span className="mt-1 block font-sans text-sm text-muted">
                        билеты {range(l.tickets)}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
          </ul>
        </section>
      ))}
      <p className="mt-8 font-sans text-sm leading-relaxed text-muted">
        Четыре файла «хорошилова» в папке «учебные материалы» — сканы без
        текстового слоя. Темы взяты по оглавлению её «Курса семинаров»:
        действительные числа, последовательности, предел и непрерывность, затем
        производная и исследование графика. Формулировки доказательств сверены
        с лекцией Семёнова (сечение, число e через Бернулли, деление отрезка
        пополам, определение $a^x$ как супремума, классификация разрывов,
        таблица производных). Аксёнов и Фихтенгольц остаются справкой там, где
        тетрадь короче билета.
      </p>
    </div>
  );
}

export function SeminarLesson({
  lesson,
  known,
  onToggle,
  onTicket,
}: {
  lesson: Lesson;
  known: boolean;
  onToggle: () => void;
  onTicket: (n: number) => void;
}) {
  return (
    <div>
      <p className="font-sans text-sm text-blue">{lesson.part}</p>
      <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">
        {lesson.id}. {lesson.title}
      </h2>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onToggle}
          className={
            known
              ? "rounded-full bg-green px-4 py-2 font-sans text-sm text-chalk"
              : "rounded-full border border-line bg-chalk px-4 py-2 font-sans text-sm text-ink"
          }
        >
          {known ? "Тема разобрана" : "Отметить тему разобранной"}
        </button>
        {lesson.tickets.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onTicket(n)}
            className="rounded-full border border-line bg-paper px-3 py-2 font-sans text-sm text-ink"
          >
            билет {n}
          </button>
        ))}
      </div>

      <Callout tone="amber" kicker="Зачем это на экзамене">
        <RichText text={lesson.why} />
      </Callout>
      <Callout tone="blue" kicker="Как на семинаре Хорошиловой">
        <RichText text={lesson.method} />
      </Callout>
      <Callout tone="green" kicker="Как на лекции Семёнова">
        <RichText text={lesson.lecture} />
      </Callout>

      <TicketFigure id={lesson.figure} />

      <Callout tone="chalk" kicker="Доказательство, которое стоит уметь">
        <RichText text={lesson.proof} />
      </Callout>
      <Callout tone="amber" kicker="Пример с пояснением">
        <RichText text={lesson.example} />
      </Callout>
      <Callout tone="rose" kicker="Где обычно ошибаются">
        <RichText text={lesson.trap} />
      </Callout>
    </div>
  );
}

function range(xs: number[]) {
  if (xs.length === 1) return String(xs[0]);
  const a = xs[0];
  const b = xs[xs.length - 1];
  if (b - a + 1 === xs.length) return `${a}–${b}`;
  return xs.join(", ");
}

function Note({ k, v }: { k: string; v: string }) {
  return (
    <div className="rounded-xl border border-line bg-chalk px-3 py-3">
      <p className="font-sans text-xs font-semibold tracking-wide text-green uppercase">{k}</p>
      <p className="mt-1 font-sans text-sm leading-snug text-ink">{v}</p>
    </div>
  );
}

export function Callout({
  tone,
  kicker,
  children,
}: {
  tone: "amber" | "green" | "blue" | "chalk" | "rose";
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
          : tone === "rose"
            ? "border-rose bg-rose-soft"
            : "border-line bg-chalk";
  const label =
    tone === "amber"
      ? "text-amber"
      : tone === "green"
        ? "text-green"
        : tone === "blue"
          ? "text-blue"
          : tone === "rose"
            ? "text-rose"
            : "text-muted";
  return (
    <section className={`mt-4 rounded-xl border-l-4 px-4 py-3 ${skin}`}>
      <p className={`font-sans text-xs font-semibold tracking-wide uppercase ${label}`}>{kicker}</p>
      <div className="readable mt-1 text-lg leading-relaxed">{children}</div>
    </section>
  );
}
