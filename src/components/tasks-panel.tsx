import { useEffect, useMemo, useState } from "react";
import { Check } from "lucide-react";
import { Markdown } from "@/components/prose";
import { courseTasks } from "@/data/course-tasks";
import { zachetTasks } from "@/data/zachet-tasks";
import { pickZachet, zachetId, type Task } from "@/data/task-types";

const NAME_KEY = "matan-zachet-who";

export const allTasks: Task[] = [...courseTasks, ...zachetTasks];

const GROUP_ORDER = [
  "Самопроверка",
  "Контрольная, ноябрь",
  "Контрольная, декабрь",
  "Зачёт. Последовательности",
  "Зачёт. Непрерывность и графики",
  "Зачёт. Пределы",
  "Зачёт. Тейлор",
  "Зачёт. Производные",
  "Зачёт. Экстремумы",
  "Зачёт. Графики",
  "Дополнительно к экзамену",
];

export function taskById(id: string): Task | undefined {
  return allTasks.find((t) => t.id === id);
}

export function filterTasks(list: Task[], query: string): Task[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  return list.filter((t) => {
    const blob = `${t.title} ${t.group} ${t.id} ${t.variant ?? ""} ${t.condition}`.toLowerCase();
    return blob.includes(q);
  });
}

export function groupTasks(list: Task[]) {
  const map = new Map<string, Task[]>();
  for (const t of list) {
    const arr = map.get(t.group) ?? [];
    arr.push(t);
    map.set(t.group, arr);
  }
  const keys = [
    ...GROUP_ORDER.filter((g) => map.has(g)),
    ...[...map.keys()].filter((g) => !GROUP_ORDER.includes(g)),
  ];
  return keys.map((g) => [g, map.get(g)!] as const);
}

export function flatForNav(query: string, currentId: string): Task[] {
  const filtered = filterTasks(allTasks, query);
  if (currentId && filtered.some((t) => t.id === currentId)) return filtered;
  return allTasks;
}

function Badge({ required }: { required: boolean }) {
  return (
    <span
      className={
        required
          ? "rounded-full bg-rose-soft px-2 py-0.5 font-sans text-xs font-semibold text-rose"
          : "rounded-full bg-amber-soft px-2 py-0.5 font-sans text-xs font-semibold text-amber"
      }
    >
      {required ? "обязательно" : "для подготовки"}
    </span>
  );
}

export function TaskSidebar({
  query,
  taskId,
  read,
  onOpen,
}: {
  query: string;
  taskId: string;
  read: string[];
  onOpen: (id: string) => void;
}) {
  const groups = groupTasks(filterTasks(allTasks, query));
  return (
    <>
      <button
        type="button"
        onClick={() => onOpen("")}
        className={
          taskId === ""
            ? "mt-2 w-full rounded-xl bg-green-soft px-3 py-2 text-left font-sans text-sm"
            : "mt-2 w-full rounded-xl px-3 py-2 text-left font-sans text-sm hover:bg-chalk"
        }
      >
        Все задачи
      </button>
      {groups.map(([group, items]) => (
        <div key={group} className="mt-3">
          <p className="px-2 font-sans text-xs font-semibold tracking-wide text-muted uppercase">{group}</p>
          <ul className="mt-1">
            {items.map((t) => {
              const know = read.includes(t.id);
              const active = t.id === taskId;
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(t.id)}
                    className={
                      active
                        ? "flex w-full items-start gap-2 rounded-xl bg-green-soft px-2 py-2 text-left"
                        : "flex w-full items-start gap-2 rounded-xl px-2 py-2 text-left hover:bg-chalk"
                    }
                  >
                    <span
                      className={
                        know
                          ? "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-green text-chalk"
                          : t.required
                            ? "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-rose bg-chalk"
                            : "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line bg-chalk"
                      }
                      aria-hidden
                    >
                      {know ? <Check className="h-4 w-4" /> : <span className="h-2 w-2 rounded-full bg-current opacity-40" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block font-sans text-sm leading-snug text-ink">{t.title}</span>
                      {!t.required && (
                        <span className="font-sans text-xs text-amber">дополнительно</span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
      {!groups.length && <p className="px-2 py-6 font-sans text-sm text-muted">Ничего не нашлось.</p>}
    </>
  );
}

function ZachetPicker({ onOpen }: { onOpen: (id: string) => void }) {
  const [surname, setSurname] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(NAME_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw) as { surname?: string; name?: string };
      if (saved.surname) setSurname(saved.surname);
      if (saved.name) setName(saved.name);
    } catch {
      /* ignore broken storage */
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(NAME_KEY, JSON.stringify({ surname, name }));
  }, [surname, name]);

  const codes = useMemo(() => pickZachet(surname, name), [surname, name]);
  const mine = codes
    ?.map((code) => taskById(zachetId(code)))
    .filter((t): t is Task => !!t);

  return (
    <section className="mt-6 rounded-2xl border border-line bg-chalk p-4">
      <h3 className="font-serif text-xl font-semibold text-ink">Мой вариант зачёта</h3>
      <p className="mt-1 font-sans text-sm leading-relaxed text-muted">
        Строка таблицы — первая буква фамилии, столбец — первая буква имени. Из каждой
        клетки берётся номер на месте этой буквы. Ниже весь зачёт, не только один вариант.
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <label className="block">
          <span className="font-sans text-xs font-semibold tracking-wide text-muted uppercase">Фамилия</span>
          <input
            value={surname}
            onChange={(e) => setSurname(e.target.value)}
            placeholder="Цецохо"
            className="mt-1 h-11 w-full rounded-xl border border-line bg-paper px-3 font-sans text-base text-ink outline-none"
          />
        </label>
        <label className="block">
          <span className="font-sans text-xs font-semibold tracking-wide text-muted uppercase">Имя</span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Тимур"
            className="mt-1 h-11 w-full rounded-xl border border-line bg-paper px-3 font-sans text-base text-ink outline-none"
          />
        </label>
      </div>
      {surname.trim() && name.trim() && !codes && (
        <p className="mt-3 font-sans text-sm text-rose">
          Этих букв нет в таблице зачёта. Проверьте первую букву или спросите, в какую строку вас поставили.
        </p>
      )}
      {mine && mine.length > 0 && (
        <ul className="mt-3 space-y-2">
          {mine.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                onClick={() => onOpen(t.id)}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-paper px-3 py-2 text-left hover:border-green"
              >
                <span className="font-sans text-sm text-ink">{t.title}</span>
                <span className="shrink-0 font-sans text-xs text-muted">{t.group.replace("Зачёт. ", "")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function TaskCatalog({
  query,
  read,
  onOpen,
}: {
  query: string;
  read: string[];
  onOpen: (id: string) => void;
}) {
  const required = allTasks.filter((t) => t.required);
  const done = required.filter((t) => read.includes(t.id)).length;
  const groups = groupTasks(filterTasks(allTasks, query));
  return (
    <div>
      <p className="font-sans text-sm text-blue">Демидович · контрольные · самопроверка</p>
      <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">Задачи</h2>
      <p className="mt-3 text-lg leading-relaxed">
        Обязательные к разбору: самопроверка, контрольная ноября, контрольная декабря и все
        номера из таблицы «зачёт, семестр 1». У каждой задачи условие и решение. Зелёным
        отмечено то, что уже разобрали. Дополнительные — типовые номера Демидовича, которых в
        зачёте нет.
      </p>
      <p className="mt-2 font-sans text-sm leading-relaxed text-muted">
        Оформление как на семинаре: эквивалентность или ряд Тейлора, потом предел. Практика в
        Диске — скан, почерк туда не копировался. У части номеров зачёта в скане Демидовича
        строка не читается: на странице стоит классическая задача с этим номером, и решается
        именно она.
      </p>
      <p className="mt-3 font-sans text-sm text-ink">
        Обязательные разобраны: {done} из {required.length}
      </p>
      {!query && <ZachetPicker onOpen={onOpen} />}
      {groups.map(([group, items]) => (
        <section key={group} className="mt-8">
          <h3 className="font-sans text-xs font-semibold tracking-wide text-muted uppercase">{group}</h3>
          <ul className="mt-2 space-y-2">
            {items.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => onOpen(t.id)}
                  className="flex w-full items-start gap-3 rounded-xl border border-line bg-chalk px-3 py-3 text-left hover:border-green"
                >
                  <span
                    className={
                      read.includes(t.id)
                        ? "grid h-9 w-9 shrink-0 place-items-center rounded-full bg-green text-chalk"
                        : "grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper"
                    }
                  >
                    {read.includes(t.id) ? <Check className="h-4 w-4" /> : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-serif text-lg leading-snug text-ink">{t.title}</span>
                    <span className="mt-1 inline-flex">
                      <Badge required={t.required} />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {!groups.length && <p className="mt-6 font-sans text-sm text-muted">Ничего не нашлось.</p>}
    </div>
  );
}

export function TaskArticle({
  task,
  known,
  onToggle,
}: {
  task: Task;
  known: boolean;
  onToggle: () => void;
}) {
  return (
    <>
      <p className="font-sans text-sm text-blue">{task.group}</p>
      <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">{task.title}</h2>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Badge required={task.required} />
        {task.variant && (
          <span className="rounded-full bg-blue-soft px-2 py-0.5 font-sans text-xs font-semibold text-blue">
            вариант {task.variant}
          </span>
        )}
        <button
          type="button"
          onClick={onToggle}
          className={
            known
              ? "rounded-full bg-green px-4 py-2 font-sans text-sm text-chalk"
              : "rounded-full border border-line bg-chalk px-4 py-2 font-sans text-sm text-ink"
          }
        >
          {known ? "Разобрано" : "Отметить, что разобрал"}
        </button>
      </div>
      <section className="mt-6 rounded-2xl border border-line bg-chalk p-4">
        <h3 className="font-sans text-xs font-semibold tracking-wide text-muted uppercase">Условие</h3>
        <div className="readable mt-2 text-lg leading-relaxed">
          <Markdown source={task.condition} />
        </div>
      </section>
      <section className="mt-4 rounded-2xl border border-line bg-paper p-4">
        <h3 className="font-sans text-xs font-semibold tracking-wide text-muted uppercase">Решение</h3>
        <div className="readable mt-2 text-lg leading-relaxed">
          <Markdown source={task.solution} />
        </div>
      </section>
    </>
  );
}
