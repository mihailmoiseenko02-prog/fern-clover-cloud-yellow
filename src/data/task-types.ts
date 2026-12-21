export type Task = {
  id: string;
  title: string;
  group: string;
  required: boolean;
  variant?: string;
  condition: string;
  solution: string;
};

export type ZachetRow = {
  letters: string;
  cells: string[][];
};

/** Столбцы — первая буква имени, слева направо. Индекс буквы в столбце выбирает задачу в каждой клетке строки. */
export const NAME_COLUMNS = ["ДЛЕР", "ГЧМС", "ВНТЮ", "БОИУ", "АПКФ", "ЭЯ"] as const;

/** Строки — первая буква фамилии. В клетке четыре номера, по позиции буквы имени. */
export const ZACHET_ROWS: ZachetRow[] = [
  {
    letters: "АНОФ",
    cells: [
      ["1366", "1368а", "1367", "1370"],
      ["1396а", "1384", "1410.2", "1412"],
      ["1512", "1510", "1511", "1513"],
      ["101б", "102", "103", "104"],
      ["738", "740а", "740б", "740в"],
      ["959", "957", "956", "955"],
    ],
  },
  {
    letters: "БМПХ",
    cells: [
      ["1364", "1365", "1351", "1361"],
      ["1385", "1396б", "1408", "1404"],
      ["1492", "1495", "1491", "1490"],
      ["105", "106", "107", "108"],
      ["740г", "740д", "740ж", "744в"],
      ["954", "953", "952", "951"],
    ],
  },
  {
    letters: "ВЛРЦЯ",
    cells: [
      ["1349", "1353", "1360", "1362"],
      ["1387", "1406г", "1396в", "1410.3"],
      ["1506", "1507", "1508", "1521"],
      ["109", "111", "112", "113"],
      ["729", "730", "731а", "731б"],
      ["950", "949", "947", "946"],
    ],
  },
  {
    letters: "ГКСЧЮ",
    cells: [
      ["1347", "1334", "1369", "1363г"],
      ["1396г", "1406в", "1387", "1395.1"],
      ["1515", "1516", "1518", "1519"],
      ["114", "115", "98", "96"],
      ["731в", "722", "727", "728"],
      ["945", "943", "941", "940"],
    ],
  },
  {
    letters: "ДИТШЭ",
    cells: [
      ["1363д", "1357", "1359", "1365"],
      ["1406б", "1396ж", "1402", "1481"],
      ["1484", "1485б", "1488", "1480"],
      ["62", "63", "65", "61"],
      ["726", "722", "713", "718"],
      ["939", "938", "937", "936"],
    ],
  },
  {
    letters: "ЕЖУЩ",
    cells: [
      ["1367б", "1328", "1348", "1334"],
      ["1402", "1410.1", "1396и", "1409"],
      ["1480", "1479", "1522", "1509а"],
      ["1455а", "1455б", "1455в", "144а"],
      ["716", "717", "719", "707"],
      ["935", "934", "933", "960а"],
    ],
  },
];

export function zachetId(code: string): string {
  return `z-${code.replaceAll(".", "-")}`;
}

export function pickZachet(surname: string, name: string): string[] | null {
  const s = surname.trim().toUpperCase().slice(0, 1);
  const n = name.trim().toUpperCase().slice(0, 1);
  if (!s || !n) return null;
  const row = ZACHET_ROWS.find((r) => r.letters.includes(s));
  const col = NAME_COLUMNS.findIndex((c) => c.includes(n));
  if (!row || col < 0) return null;
  const pos = NAME_COLUMNS[col].indexOf(n);
  return row.cells.map((cell) => cell[Math.min(pos, cell.length - 1)]).filter(Boolean);
}
