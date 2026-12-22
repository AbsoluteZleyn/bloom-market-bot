# Bloom | Flower marketplace moderation

[Live demo / Открыть демо](https://velar-trio-lab.vshu2025.chatgpt.site/bloom/)

![Bloom](media/flowers.webp)

Admins reformat listings and have to keep sold bouquets off the feed.

**Try it**  Submit a listing, return it for edits, update its price, approve it and mark it sold.

**Scope**  Browser simulation of both roles. Telegram setup is separate. Telegram setup and offline API tests are documented in [telegram/README.md](telegram/README.md).

**Built with**  React · TypeScript · Python · SQLite · Telegram Bot API

## Run locally

Node.js 24 and Python 3.11+. The demo uses Russian UI and fictional data.

```sh
npm ci
npm run build
npm test
python -m http.server 8080 --directory dist
```

Open http://localhost:8080. Publish the contents of dist on a static host. Keep private credentials outside the web build.

## Модерация цветочного канала

Администратору приходится переписывать объявления и отслеживать проданные букеты.

Отправьте букет на проверку. Верните его с комментарием, исправьте цену, одобрите и отметьте продажу.

Симулятор ролей в браузере. Telegram подключается отдельно. Данные демонстрационные. Для локального запуска выполните команды выше.
