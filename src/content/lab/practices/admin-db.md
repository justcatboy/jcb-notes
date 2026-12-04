---
title: 'Админка: база данных'
description: 'Просмотр таблиц базы в админке: только чтение, явный список таблиц, скрытые секреты.'
date: 2026-11-25
order: 3
---

## Суть

Раздел «База» показывает строки таблиц как есть — чтобы разобраться в данных без доступа к серверу базы. Только
чтение, только таблицы из явного списка, секреты скрывает сервер.

## Правила

- **Доступ** — те же права админа, что у остальной админки.
- **Только чтение**: ручек на изменение нет.
- **Таблицы — из явного списка в коде**: имя из адреса ищется в списке, произвольное имя до базы не доходит; нет в
  списке — 404.
- **Скрытые колонки — в том же списке**, у каждой таблицы. Значение скрытой колонки сервер заменяет на «•••» до
  отправки. Скрывать: хеши паролей, токены, ключи, коды подтверждения.
- **Новая таблица** попадает в просмотр после решения, что в ней скрыть.
- **Поиск** — по текстовым колонкам, кроме скрытых.
- **Имена таблиц и колонок — как в базе.** Если часть схемы принадлежит библиотеке — у таблицы и колонки отметка,
  чья она.

## Вид

- **Слева — таблицы** с числом строк, **справа — строки**, на всю оставшуюся ширину и высоту.
- **Новые строки сверху.**
- **Над таблицей** — перечень скрытых колонок.
- **Строка страниц всегда видна**, прокручивается сама таблица.
- **Состояние — в адресе**: таблица, поиск, страница.

## Проверка

- Скрытые колонки приходят с сервера как «•••»: проверка по ответу ручки, а не по странице.
- Имя таблицы вне списка — 404.
- Поиск по скрытой колонке ничего не находит.
- Каждая таблица схемы есть в списке просмотра или явно исключена: проверка сравнивает схему и список.

## Образец: Drizzle

Страницы по 10 / 50 / 100 / 200 строк.

| Ручка | Что |
|---|---|
| `GET /api/admin/db/tables` | таблицы: имя, число строк, колонки с отметками «скрыта» и «чья» |
| `GET /api/admin/db/tables/:name?q=&offset=&limit=` | строки таблицы, скрытые значения — «•••» |

```ts title="server/utils/db-browser.ts"
interface BrowsedTable {
  table: PgTable
  hidden: string[] // колонки, значения которых не показываем
  order: PgColumn // новые сверху
}

const TABLES: Record<string, BrowsedTable> = {
  user: { table: schema.user, hidden: [], order: schema.user.createdAt },
  session: { table: schema.session, hidden: ['token'], order: schema.session.updatedAt },
  account: { table: schema.account, hidden: ['password', 'accessToken', 'refreshToken', 'idToken'], order: schema.account.createdAt },
  admin_actions: { table: schema.adminActions, hidden: [], order: schema.adminActions.id }
}

export const HIDDEN_VALUE = '•••'

export async function tableRows(name: string, opts: { q?: string, offset: number, limit: number }) {
  const browsed = TABLES[name]
  if (!browsed) throw createError({ statusCode: 404 })
  const columns = getTableColumns(browsed.table)
  const searchable = Object.entries(columns)
    .filter(([key, col]) => !browsed.hidden.includes(key) && col.dataType === 'string')
  const where = opts.q ? or(...searchable.map(([, col]) => ilike(col, `%${opts.q}%`))) : undefined
  const rows = await useDb().select().from(browsed.table).where(where)
    .orderBy(desc(browsed.order)).offset(opts.offset).limit(opts.limit)
  return rows.map(row => Object.fromEntries(Object.entries(row)
    .map(([key, value]) => [key, browsed.hidden.includes(key) && value !== null ? HIDDEN_VALUE : value])))
}
```

Если часть схемы — от better-auth: в базе он свои таблицы не помечает, отметки берутся из его описания схемы —
`getAuthTables({})` для ядра и `plugin.schema` для плагинов; остальное — своё.
