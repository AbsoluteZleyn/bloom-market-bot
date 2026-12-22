"""Bloom: one moderator, one channel. Python 3.11+, no third-party dependencies."""
import json, os, re, sqlite3, time, urllib.request


def parse_post(caption, username):
    parts = [s.strip() for s in caption.split('|')]
    if len(parts) != 3 or not all(parts) or not re.fullmatch(r'[1-9][0-9]{0,6}', parts[1]):
        raise ValueError('Формат подписи: Пионы | 18500 | Медеуский')
    if not username:
        raise ValueError('Добавьте username в Telegram для связи.')
    if any(len(x)>80 or '\n' in x or '@' in x for x in parts):
        raise ValueError('Сократите подпись и уберите контакты. Бот добавит ваш username.')
    cost = f'{int(parts[1]):,}'.replace(',', ' ')
    return f'{parts[0]}\n{cost} ₸ · Алматы, {parts[2]} район\n@{username}'


def button(text, data):
    return {'inline_keyboard': [[{'text': text, 'callback_data': data}]]}


class Bot:
    def __init__(self, path, api, admin, channel):
        self.db = sqlite3.connect(path)
        self.api, self.admin, self.channel = api, admin, channel
        self.db.executescript('''
          CREATE TABLE IF NOT EXISTS posts(id INTEGER PRIMARY KEY, seller INTEGER, photo TEXT, body TEXT, status TEXT, msg INTEGER);
          CREATE TABLE IF NOT EXISTS cursor_state(id INTEGER PRIMARY KEY, next_id INTEGER);
        ''')

    def send(self, who, text, **kw):
        return self.api('sendMessage', chat_id=who, text=text, **kw)

    def handle(self, update):
        if 'callback_query' in update:
            cb = update['callback_query']
            result = self.action(cb['from']['id'], cb.get('data', ''))
            return self.api('answerCallbackQuery', callback_query_id=cb['id'], text=result)
        m = update.get('message', {})
        if m.get('chat', {}).get('type') != 'private':
            return
        user = m['from']['id']
        if m.get('text') == '/mine':
            for key, body in self.db.execute("SELECT id,body FROM posts WHERE seller=? AND status='published'", (user,)):
                self.send(user, body, reply_markup=button('Продано', f'sold:{key}'))
            return self.send(user, 'Список активных публикаций завершён.')
        if not m.get('photo'):
            return self.send(user, 'Отправьте фото с подписью «Пионы | 18500 | Медеуский». После одобрения фото, район, цена и ваш @username появятся в канале. /mine для управления.')
        try:
            body = parse_post(m.get('caption', ''), m['from'].get('username'))
        except ValueError as e:
            return self.send(user, str(e))
        key, photo = update['update_id'], m['photo'][-1]['file_id']
        with self.db:
            added = self.db.execute("INSERT OR IGNORE INTO posts VALUES(?,?,?,?,'pending',NULL)", (key,user,photo,body))
        if not added.rowcount:
            return
        buttons = button('Одобрить', f'ok:{key}')
        buttons['inline_keyboard'].extend(button('Вернуть на доработку', f'no:{key}')['inline_keyboard'])
        self.api('sendPhoto', chat_id=self.admin, photo=photo, caption=body, reply_markup=buttons)
        self.send(user, 'На модерации.')

    def action(self, user, data):
        match = re.fullmatch(r'(ok|no|sold):(\d{1,15})', data)
        if not match:
            return 'Некорректная команда'
        act, key = match.groups()
        row = self.db.execute("SELECT seller,photo,body,status,msg FROM posts WHERE id=?", (key,)).fetchone()
        if not row:
            return 'Не найдено'
        seller, photo, body, status, msg = row
        if user != self.admin and not (act == 'sold' and user == seller):
            return 'Нет доступа'
        if status != ('published' if act == 'sold' else 'pending'):
            return 'Уже обработано'
        with self.db:
            self.db.execute("UPDATE posts SET status='processing' WHERE id=?", (key,))
        if act == 'ok':
            msg = self.api('sendPhoto', chat_id=self.channel, photo=photo, caption=body)['message_id']
            state, text = 'published', 'Опубликовано'
        elif act == 'sold':
            self.api('editMessageCaption', chat_id=self.channel, message_id=msg, caption='ПРОДАНО · '+body.splitlines()[0])
            state, text = 'sold', 'Отмечено проданным'
        else:
            state, text = 'returned', 'Проверьте фото, цену и район и отправьте объявление заново.'
        with self.db:
            self.db.execute('UPDATE posts SET status=?,msg=? WHERE id=?', (state,msg,key))
        self.send(seller, text, **({'reply_markup':button('Продано','sold:'+key)} if act=='ok' else {}))
        return text


def run():
    token = os.environ['BOT_TOKEN']
    def api(method, **params):
        req = urllib.request.Request('https://api.telegram.org/bot'+token+'/'+method, data=json.dumps(params).encode(),headers={'Content-Type':'application/json'})
        with urllib.request.urlopen(req,timeout=40) as f:
            data=json.load(f)
        if not data['ok']:
            raise RuntimeError('API error')
        return data['result']
    bot = Bot(os.getenv('BLOOM_DB','bloom.sqlite'),api,int(os.environ['ADMIN_ID']),os.environ['CHANNEL_ID'])
    pos=bot.db.execute('SELECT next_id FROM cursor_state WHERE id=1').fetchone()
    offset=pos[0] if pos else 0
    while True:
        try:
            for u in api('getUpdates',offset=offset,timeout=25,allowed_updates=['message','callback_query']):
                try:
                    bot.handle(u)
                except Exception as e:
                    print('Check update',u['update_id'],type(e).__name__,flush=True)
                offset=u['update_id']+1
                with bot.db:
                    bot.db.execute('INSERT OR REPLACE INTO cursor_state VALUES(1,?)',(offset,))
        except Exception as e:
            print('Polling stopped temporarily:',type(e).__name__,flush=True)
            time.sleep(5)


if __name__ == '__main__':
    run()
