# Модерация пользовательских вариантов

Предложения сохраняются в `public.poll_proposals` со статусом `pending`. Посетители могут только отправлять предложения. Читать очередь и менять статус через публичный сайт нельзя.

## Посмотреть очередь

В Supabase → SQL Editor выполнить:

```sql
select id, label, created_at
from public.poll_proposals
where status = 'pending'
order by created_at asc;
```

## Одобрить вариант

Скопировать `id` нужного предложения и выполнить:

```sql
update public.poll_proposals
set status = 'approved'
where id = 'ВСТАВЬ_UUID' and status = 'pending';
```

После одобрения вариант автоматически появится в голосовании и результатах. Уже отправленные голоса не сбрасываются.

## Отклонить вариант

```sql
update public.poll_proposals
set status = 'rejected'
where id = 'ВСТАВЬ_UUID' and status = 'pending';
```

Важно: модерировать нужно только через Supabase SQL Editor под своей учётной записью. Не добавляй ключ `service_role` в `config.js` или другие файлы сайта. В этой версии нет отдельной веб-админки; модерация выполняется вручную в Supabase.
