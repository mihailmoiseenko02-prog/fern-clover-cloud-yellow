const FILE_ID = "1zoFnkJuOy5ZeU_DzitzeMsQhl5_RmGNd";
const VIEW = `https://drive.google.com/file/d/${FILE_ID}/view`;
const PREVIEW = `https://drive.google.com/file/d/${FILE_ID}/preview`;

export function NotesPanel() {
  return (
    <div>
      <p className="font-sans text-sm text-blue">Тетрадь к экзамену · без перепечатки</p>
      <h2 className="mt-1 font-serif text-3xl font-semibold leading-tight text-ink">Конспект</h2>
      <p className="mt-3 text-lg leading-relaxed">
        Это исходный файл «матанализ.pdf»: рукописные заметки как есть, без набора и без
        правок. Билеты рядом остаются устным каркасом, конспект — сама тетрадь.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={VIEW}
          target="_blank"
          rel="noreferrer"
          className="rounded-full bg-green px-4 py-2 font-sans text-sm text-chalk"
        >
          Открыть конспект в Диске
        </a>
        <a
          href={PREVIEW}
          target="_blank"
          rel="noreferrer"
          className="rounded-full border border-line bg-chalk px-4 py-2 font-sans text-sm text-ink"
        >
          На весь экран
        </a>
      </div>
      <p className="mt-3 font-sans text-sm leading-relaxed text-muted">
        Файл большой и закрытый. Если ниже виден запрос входа Google — откройте его со
        своего аккаунта. Чтобы одногруппники видели тетрадь прямо здесь, в Диске включите
        доступ «все, у кого есть ссылка».
      </p>
      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-chalk">
        <iframe
          title="Конспект матанализа"
          src={PREVIEW}
          className="h-[72vh] min-h-[28rem] w-full bg-chalk"
        />
      </div>
    </div>
  );
}
