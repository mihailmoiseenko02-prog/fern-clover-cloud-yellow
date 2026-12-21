import type { DrillCard, DrillKind } from "@/data/drill";
import { RichText } from "@/components/prose";

const TONE: Record<DrillKind, string> = {
  Определение: "bg-green-soft text-green",
  Теорема: "bg-blue-soft text-blue",
  Лемма: "bg-amber-soft text-amber",
  Следствие: "bg-rose-soft text-rose",
  Критерий: "bg-paper-2 text-ink",
  Принцип: "bg-paper-2 text-ink",
};

export function DrillSidebar({
  cards,
  index,
  known,
  query,
  onOpen,
}: {
  cards: DrillCard[];
  index: number;
  known: string[];
  query: string;
  onOpen: (i: number) => void;
}) {
  const needle = query.trim().toLowerCase();
  const visible = cards
    .map((card, i) => ({ card, i }))
    .filter(({ card }) => !needle || `${card.kind} ${card.title} ${card.body}`.toLowerCase().includes(needle));
  return (
    <ul className="mt-2">
      {visible.map(({ card, i }) => (
        <li key={card.id}>
          <button
            type="button"
            onClick={() => onOpen(i)}
            className={
              i === index
                ? "flex w-full items-start gap-2 rounded-xl bg-green-soft px-2 py-2 text-left"
                : "flex w-full items-start gap-2 rounded-xl px-2 py-2 text-left hover:bg-chalk"
            }
          >
            <span className={`mt-0.5 rounded-full px-2 py-1 font-sans text-xs font-semibold ${TONE[card.kind]}`}>
              {card.kind.slice(0, 3)}
            </span>
            <span className="min-w-0 font-sans text-sm leading-snug text-ink">
              {known.includes(card.id) ? "✓ " : ""}
              {card.title}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function DrillPanel({
  cards,
  index,
  known,
  onToggle,
  onShuffle,
}: {
  cards: DrillCard[];
  index: number;
  known: string[];
  onToggle: (id: string) => void;
  onShuffle: () => void;
}) {
  const card = cards[index];
  if (!card) {
    return <p className="font-sans text-sm text-muted">Формулировки ещё не собраны.</p>;
  }
  const know = known.includes(card.id);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-sans text-sm text-blue">Заучивание · каждый заход в новом порядке</p>
        <button
          type="button"
          onClick={onShuffle}
          className="rounded-full border border-line bg-chalk px-3 py-1 font-sans text-sm text-ink"
        >
          Перемешать
        </button>
      </div>
      <div className="mt-4 rounded-2xl border border-line bg-chalk px-4 py-5">
        <span className={`inline-block rounded-full px-3 py-1 font-sans text-sm font-semibold ${TONE[card.kind]}`}>
          {card.kind}
        </span>
        {card.ticket > 0 && (
          <p className="mt-3 font-sans text-xs font-semibold tracking-wide text-muted uppercase">
            билет {card.ticket}
          </p>
        )}
        <h2 className="mt-1 font-serif text-2xl font-semibold leading-tight text-ink">{card.title}</h2>
        <div className="readable mt-3 text-lg leading-relaxed">
          <RichText text={card.body} heavy />
        </div>
      </div>
      <button
        type="button"
        onClick={() => onToggle(card.id)}
        className={
          know
            ? "mt-4 rounded-full bg-green px-4 py-2 font-sans text-sm text-chalk"
            : "mt-4 rounded-full border border-line bg-chalk px-4 py-2 font-sans text-sm text-ink"
        }
      >
        {know ? "Отмечено: помню" : "Отметить, что помню"}
      </button>
      <p className="mt-3 font-sans text-sm text-muted">
        {index + 1} из {cards.length}. Порядок другой при каждом входе в раздел и по кнопке «Перемешать».
      </p>
    </div>
  );
}
