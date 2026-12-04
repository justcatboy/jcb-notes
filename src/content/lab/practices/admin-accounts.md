---
title: 'Админка: управление аккаунтами'
description: 'Учётки в админке при открытой и закрытой регистрации: создание, отключение, права админа, журнал.'
date: 2026-11-25
order: 2
---

## Суть

Админ управляет учётками по тем же правилам, что действуют для всех. Каждое изменение записано в журнал в той же
транзакции, опасные действия обратимы или ограничены.

## Режимы

Проект выбирает режим и записывает его.

| Режим | Кто бывает | Раздел «Люди» |
|---|---|---|
| Один админ | только админ из окружения | нет: админ меняет только свой пароль |
| Админы | несколько админов | есть: создать, назначить и снять права, отключить |
| Админ и пользователи | админы и доверенные люди | есть: всё из закрытой регистрации |
| Открытая регистрация | кто угодно | есть: всё из открытой регистрации |

## Общие правила

- **Админ защищён от админа**: админа нельзя отключить, забанить или удалить, пока у него есть права; последнего
  админа нельзя лишить прав; права из окружения снимаются только в окружении.
- **Пароли админ не видит**: человек задаёт пароль сам — по одноразовой ссылке или коду.
- **Выход на всех устройствах** — отдельное действие.
- **Карточка**: данные, способы входа, сессии, история действий админов с этим человеком.
- **id из адреса** проверяется по формату до запроса в базу: неверный — 404.

## Закрытая регистрация

Учётки создаёт админ, самостоятельной регистрации нет.

- **Создание**: админ вводит имя и способ входа (почту или логин); человек получает одноразовую ссылку-приглашение
  со сроком и сам задаёт пароль.
- **Ссылка видна админу**: передать её можно и без настроенной почты. Если почта настроена — ещё и письмом.
- **Сброс пароля** — такой же одноразовой ссылкой; прежние ссылки при этом гаснут.
- **Отключение** вместо бана: вход закрыт, сразу выход на всех устройствах; включить обратно можно в любой момент.
- **Удаление** — после подтверждения; данные человека удаляются или передаются — решение записано в проекте.
- **Права админа** назначаются и снимаются в карточке.

## Открытая регистрация

- **Список**: поиск по всем идентификаторам, фильтры по состояниям, отметки у строки.
- **Причина обязательна** для бана и удаления — человек её увидит.
- **Бан со сроком** или навсегда; снять можно в любой момент.
- **Удаление отложенное**: сразу выход на всех устройствах, данные стираются после срока, до срока — отмена.
- **Права админа** — только человеку с подтверждённой почтой и без бана.
- **Помощь по общим правилам**: смена имени — с теми же проверками, что у всех; письмо со сбросом пароля — с общим
  лимитом писем; ручное подтверждение почты — только если человек доказал, что почта его.

## Журнал действий

- **Каждое изменение — запись**: кто, что, с кем, когда, подробности (причина, срок, было → стало).
- **Запись — в той же транзакции**, что и действие: без записи нет и действия.
- **Журнал только пополняется** и переживает удаление учёток: ссылки на людей — значениями, без внешних ключей.
- **Типы действий** перечислены в одном месте вместе с полями подробностей.

## Проверка

- Каждое изменяющее действие оставляет строку в журнале.
- Отказ: отключение, бан и удаление админа; снятие прав последнего админа и админа из окружения.
- Отключение и бан действуют сразу: следующий запрос человека уже отклонён или видит бан.
- Ссылка-приглашение и ссылка сброса срабатывают один раз и гаснут по сроку.
- При закрытой регистрации ручки самостоятельной регистрации отвечают 404.

## Образец: Nuxt + Drizzle

Значения по умолчанию: приглашение и сброс — 72 часа; бан — 1, 7, 30 дней или навсегда; отложенное удаление —
14 дней; прежний логин закреплён за человеком 30 дней.

| Ручка | Режим | Что |
|---|---|---|
| `GET /api/admin/stats` | все | сводка |
| `GET /api/admin/users?q=&filter=&offset=&limit=` | кроме одного админа | список; `filter`: `admins`, `disabled`, `banned`, `unverified`, `deleting` |
| `GET /api/admin/users/:id` | кроме одного админа | карточка: сессии, история |
| `POST /api/admin/users` | закрытая | создать `{ name, email?, username? }` → ссылка-приглашение |
| `POST /api/admin/users/:id/invite` | закрытая | новая ссылка (сброс пароля) |
| `POST` / `DELETE /api/admin/users/:id/disable` | закрытая | отключить / включить |
| `DELETE /api/admin/users/:id` | закрытая | удалить |
| `POST` / `DELETE /api/admin/users/:id/ban` | открытая | бан `{ reason, until? }` / снять |
| `POST` / `DELETE /api/admin/users/:id/delete` | открытая | удалить `{ reason }` / отменить |
| `POST /api/admin/users/:id/password-reset` | открытая | письмо со сбросом пароля |
| `POST /api/admin/users/:id/verify-email` | открытая | подтвердить почту вручную |
| `PATCH /api/admin/users/:id` | кроме одного админа | сменить имя и/или логин |
| `POST` / `DELETE /api/admin/users/:id/admin` | кроме одного админа | назначить / снять права |
| `DELETE /api/admin/users/:id/sessions` | кроме одного админа | выход на всех устройствах |
| `GET /api/admin/actions?user=&before=&limit=` | кроме одного админа | журнал |

| Действие | Подробности |
|---|---|
| `user.created` | `via`: `email` / `username` |
| `user.invite_issued` | `expires` |
| `user.disabled` / `user.enabled` | — |
| `user.deleted` | — |
| `user.ban` | `reason`, `until` (null — навсегда) |
| `user.unban` | `reason` — прежняя причина |
| `user.delete_requested` | `at`, `reason` |
| `user.delete_cancelled` | — |
| `user.admin_granted` / `user.admin_revoked` | — |
| `user.sessions_revoked` | `removed` — сколько сессий закрыто |
| `user.renamed` / `user.username_changed` | `from`, `to` |
| `user.password_reset_sent` | — |
| `user.email_verified` | `email` |

```ts title="db/schema.ts"
export const adminActions = pgTable('admin_actions', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  at: timestamp('at').notNull().defaultNow(),
  adminId: text('admin_id').notNull(),
  action: text('action').notNull(),
  targetUserId: text('target_user_id'),
  data: jsonb('data')
})
```

```ts title="server/utils/roles.ts"
export async function logAdminAction(
  input: { admin: UserRow, action: AdminActionType, target?: UserRow | null, data?: Record<string, unknown> | null },
  db: Pick<ReturnType<typeof useDb>, 'insert'> = useDb()
) {
  await db.insert(adminActions).values({
    adminId: input.admin.id,
    action: input.action,
    targetUserId: input.target?.id ?? null,
    data: input.data ?? null
  })
}
```

```ts title="server/api/admin/users/[id]/disable.post.ts"
export default defineEventHandler(async (event) => {
  const admin = await requireAdmin(event)
  const target = await userById(getRouterParam(event, 'id') ?? '')
  if (!target) throw createError({ statusCode: 404, message: 'Нет такого пользователя' })
  if (adminVia(target)) throw createError({ statusCode: 400, message: 'Сначала снять права админа' })

  const row = await useDb().transaction(async (tx) => {
    const [updated] = await tx.update(user).set({ disabledAt: new Date() }).where(eq(user.id, target.id)).returning()
    await tx.delete(session).where(eq(session.userId, target.id))
    await logAdminAction({ admin, action: 'user.disabled', target }, tx)
    return updated!
  })
  return adminUserRow(row)
})
```

```ts title="server/api/admin/users/[id]/admin.delete.ts"
const via = adminVia(target)
if (!via) return adminUserRow(target)
if (via === 'env') throw createError({ statusCode: 400, message: 'Админ из окружения — убрать в окружении' })
if (await adminCount() <= 1) throw createError({ statusCode: 400, message: 'Это последний админ' })
```
