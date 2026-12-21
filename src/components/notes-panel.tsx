import { chapters } from "@/data/conspect";
import { TicketFigure } from "@/components/figures";
import { Markdown } from "@/components/prose";

export function NotesSidebar({
  chapter,
  query,
  onOpen,
}: {
  chapter: number;
  query: string;
  onOpen: (id: number) => void;
}) {
  const needle = query.trim().toLowerCase();
  const visible = chapters.filter((c) => {
    if (!needle) return true;
    const blob = `${c.id} ${c.part} ${c.title} ${c.blocks
      .map((b) => (b.kind === "text" ? b.text : `${b.caption} ${b.id}`))
      .join(" ")}`.toLowerCase();
    return blob.includes(needle);
  });
  const parts: string[] = [];
  for (const c of visible) if (!parts.includes(c.part)) parts.push(c.part);
  return (
    <>
      <button
        type="button"
        onClick={() => onOpen(0)}
        className={
          chapter === 0
            ? "mt-2 w-full rounded-xl bg-green-soft px-3 py-2 text-left font-sans text-sm"
            : "mt-2 w-full rounded-xl px-3 py-2 text-left font-sans text-sm hover:bg-chalk"
        }
      >
        Все темы конспекта
      </button>
      {parts.map((part) => (
        <div key={part} className="mt-3">
          <p className="px-2 font-sans text-xs font-semibold tracking-wide text-muted uppercase">{part}</p>
          <ul className="mt-1">
            {visible
              .filter((c) => c.part === part)
              .map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    onClick={() => onOpen(c.id)}
                    className={
                      c.id === chapter
                        ? "flex w-full items-start gap-2 rounded-xl bg-green-soft px-2 py-2 text-left"
                        : "flex w-full items-start gap-2 rounded-xl px-2 py-2 text-left hover:bg-chalk"
                    }
                  >
                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line bg-chalk font-sans text-sm text-ink">
                      {c.id}
                    </span>
                    <span className="font-sans text-sm leading-snug text-ink">{c.title}</span>
                  </button>
                </li>
              ))}
          </ul>
        </div>
      ))}
      {needle && !visible.length && (
        <p className="px-2 py-6 font-sans text-sm text-muted">Ничего не нашлось.</p>
      )}
    </>
  );
}

export function NotesPanel({
  chapter,
  onOpen,
}: {
  chapter: number;
  onOpen: (id: number) => void;
}) {
  if (chapter === 0) {
    return (
      <div>
        <p className="font-sans text-sm text-blue">Лекция Семёнова · 1 семестр</p>
        <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">Конспект</h2>
        <p className="mt-3 text-lg leading-relaxed">
          Электронная тетрадь: определения и теоремы так, как они стоят в конспекте, и
          рядом чертёж — щель в рациональных, супремум, ε-полоса, милиционеры, число e,
          касательная, Тейлор, выпуклость, асимптоты.
        </p>
        <ul className="mt-6 space-y-2">
          {chapters.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onOpen(c.id)}
                className="flex w-full items-start gap-3 rounded-xl border border-line bg-chalk px-3 py-3 text-left hover:border-green"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper font-sans text-sm">
                  {c.id}
                </span>
                <span>
                  <span className="block font-sans text-xs font-semibold tracking-wide text-muted uppercase">
                    {c.part}
                  </span>
                  <span className="font-serif text-lg leading-snug text-ink">{c.title}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const page = chapters.find((c) => c.id === chapter) ?? chapters[0];
  return (
    <div>
      <p className="font-sans text-sm text-blue">{page.part}</p>
      <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">{page.title}</h2>
      {page.blocks.map((block, i) =>
        block.kind === "text" ? (
          <div key={i} className="readable mt-4 text-lg leading-relaxed">
            <Markdown source={block.text} />
          </div>
        ) : (
          <figure key={i} className="mt-4">
            <TicketFigure id={block.id} />
            <figcaption className="mt-1 font-sans text-sm leading-relaxed text-muted">{block.caption}</figcaption>
          </figure>
        ),
      )}
    </div>
  );
}
