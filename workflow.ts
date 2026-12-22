export const steps = ["Заявка", "Замер", "Смета", "Договор"];
export const stages = [
  "Черновик",
  "На проверке",
  "Опубликовано",
  "Продано",
  "На доработке",
];
export const transitions = [[1], [2, 4], [3], [], [1]];
export function move(stage, next) {
  if (!transitions[stage]?.includes(next)) throw Error("Недоступный переход");
  return next;
}
export const amount = (r) => r.qty * r.rate + r.extra;
export function totals(rows) {
  return steps.map((_, j) =>
    rows.filter((r) => r.stage === j).reduce((s, r) => s + amount(r), 0),
  );
}
export function csv(rows) {
  const esc = (v) =>
    '"' +
    String(v)
      .replace(/^[\s]*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"';
  return (
    "\ufeff" +
    [
      ["Проект", "Этап", "Количество", "Цена", "Доплаты", "Итого"],
      ...rows.map((r) => [
        r.name,
        steps[r.stage],
        r.qty,
        r.rate,
        r.extra,
        amount(r),
      ]),
    ]
      .map((row) => row.map(esc).join(";"))
      .join("\r\n")
  );
}
