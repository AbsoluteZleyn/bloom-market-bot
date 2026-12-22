import React, { useState as use } from "react";
import { createRoot } from "react-dom/client";
import { steps, stages, move, totals, amount, csv } from "./workflow";
const bloom = true;
function save(s, name) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([s], { type: "text/plain;charset=utf-8" }),
  );
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 8000);
}
const price = (n) => Number(n).toLocaleString("ru-RU");
function Bloom() {
  const [step, stage] = use(0),
    [img, pic] = use("./media/flowers.webp"),
    [name, title] = use("Пионы и ранункулюсы"),
    [area, region] = use("Медеуский"),
    [cost, set] = use("18500"),
    [contact, tg] = use("@bloom_demo"),
    [reason, comment] = use("Уточните район самовывоза"),
    [msg, note] = use(""),
    [log, logset] = use([]);
  const post =
    name + "\n" + price(cost) + " ₸ · Алматы, " + area + " район\n" + contact;
  const can = step === 0 || step === 4;
  function next(n) {
    stage(move(step, n));
    logset([...log, stages[n] + (n === 4 ? " · " + reason : "")]);
    note("");
  }
  return (
    <>
      <div className="headline">
        <div>
          <small>Алматы / Демо модерации</small>
          <h1>Цветочная биржа</h1>
        </div>
        <b role="status">{stages[step]}</b>
      </div>
      <div className="split">
        <div>
          <h2>
            {
              [
                "Создайте объявление",
                "Проверьте публикацию",
                "Объявление в ленте",
                "Букет продан",
                "Внесите исправления",
              ][step]
            }
          </h2>
          {step === 4 && <p>Комментарий модератора · {reason}</p>}
          {can ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!name.trim() || !area.trim())
                  return note("Заполните название и район");
                next(1);
              }}
            >
              <label>
                Фото букета
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => {
                    let f = e.target.files[0];
                    if (!f) return;
                    if (
                      f.size > 8000000 ||
                      !["image/jpeg", "image/webp", "image/png"].includes(
                        f.type,
                      )
                    )
                      return note("Нужен JPG, PNG или WebP до 8 МБ");
                    let url = URL.createObjectURL(f);
                    let test = new Image();
                    test.onload = () => {
                      if (img.startsWith("blob:")) URL.revokeObjectURL(img);
                      pic(url);
                      note("");
                    };
                    test.onerror = () => {
                      URL.revokeObjectURL(url);
                      note("Фото не читается");
                    };
                    test.src = url;
                  }}
                />
              </label>
              <label>
                Состав букета
                <input
                  required
                  maxLength={70}
                  value={name}
                  onChange={(e) => title(e.target.value)}
                />
              </label>
              <label>
                Район
                <input
                  required
                  maxLength={36}
                  value={area}
                  onChange={(e) => region(e.target.value)}
                />
              </label>
              <label>
                Цена в тенге
                <input
                  required
                  type="number"
                  min="1"
                  max="9999999"
                  value={cost}
                  onChange={(e) => set(e.target.value)}
                />
              </label>
              <label>
                Telegram для связи
                <input
                  required
                  pattern="@[a-zA-Z0-9_]{5,32}"
                  value={contact}
                  onChange={(e) => tg(e.target.value)}
                />
              </label>
              <button>На модерацию</button>
            </form>
          ) : step === 1 ? (
            <>
              <p>
                Теперь вы в роли администратора. Проверьте фото, цену и способ
                связи. Можно одобрить пост или вернуть автору.
              </p>
              <button onClick={() => next(2)}>Одобрить в демо</button>
              <label>
                Причина возврата
                <input
                  value={reason}
                  onChange={(e) => comment(e.target.value)}
                />
              </label>
              <button
                className="alt"
                disabled={!reason.trim()}
                onClick={() => next(4)}
              >
                Вернуть автору
              </button>
            </>
          ) : step === 2 ? (
            <>
              <p>
                Автор может сохранить текст объявления или убрать проданный
                букет из активной ленты.
              </p>
              <button onClick={() => next(3)}>Отметить проданным</button>{" "}
              <button className="alt" onClick={() => save(post, "bloom.txt")}>
                Скачать текст
              </button>
            </>
          ) : (
            <>
              <p>
                В активной ленте объявлений больше нет. Карточка перемещена в
                архив.
              </p>
              <button onClick={() => location.reload()}>Создать заново</button>
            </>
          )}
          <p role="status">{msg}</p>
          {log.length > 0 && (
            <ol>
              {log.map((l, i) => (
                <li key={i}>{l}</li>
              ))}
            </ol>
          )}
          <p>
            Веб-демо. Все роли доступны в одной вкладке. Сообщения в Telegram не
            отправляются.
          </p>
        </div>
        <article className={step === 3 ? "sold" : ""}>
          <div className="tag">
            {step === 3
              ? "Архив"
              : step === 2
                ? "Лента канала"
                : "Предпросмотр"}
          </div>
          <img src={img} alt="Фото объявления" />
          <h2>{name}</h2>
          <strong>{price(cost)} ₸</strong>
          <p>
            Алматы, {area} район
            <br />
            {contact}
          </p>
        </article>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(
  <main className={bloom ? "bloom" : "crm"}>
    <header>
      <b>{bloom ? "Bloom." : "Draft CRM"}</b>
      <a href="#root">Наверх</a>
    </header>
    <Bloom />
  </main>,
);
