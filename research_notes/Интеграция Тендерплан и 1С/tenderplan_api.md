# API и экспорт данных Тендерплана (tenderplan.ru): интеграция с 1С и LLM-пайплайном

Дата сбора: 2026-11-16. Методологическая оговорка: сайт tenderplan.ru (включая https://tenderplan.ru/api/doc/) и mindcloud.co **не открылись из этой исследовательской сессии** (сетевое ограничение песочницы, не проблема сайтов). Основной первоисточник по API — полная OpenAPI 3.0.3-спецификация «Тендерплан API 3.5.0», выгруженная третьим лицом из Swagger-UI на tenderplan.ru/api/doc/ и опубликованная на GitHub (репозиторий MissiaL/tenderplan-api, последний коммит 2026-08-23). Спецификацию я скачал и разобрал локально: пути, параметры и права (PERMISSION) ниже взяты из неё. Раздел про OAuth и квоты в этом репозитории — копия `info.description` из официальной спеки. Перед продакшеном всё равно нужно сверить с живым https://tenderplan.ru/api/doc/.

## 1. Есть ли у Тендерплана публичный/партнёрский API, где документация, какие эндпоинты

### Takeaway
Да. У Тендерплана есть открытый REST API (OAuth 2.0 / PAT, JSON), документированный в Swagger-UI на https://tenderplan.ru/api/doc/. Версия спеки 3.5.0: 374 пути, 380 операций, 46 тегов. Покрыто почти всё: тендеры и их файлы, ключи, метки, комментарии, задачи, чек-листы, фильтры, аналитика по заказчикам и поставщикам, РНП, акты, банковские гарантии. Отдельного API-домена нет: всё живёт под `https://tenderplan.ru/api/...`.

### Cited Findings
- Официальный FAQ Тендерплана упоминает кейс открытого API и ссылку на документацию tenderplan.ru/api/doc/ — [FAQ Тендерплан](https://tenderplan.ru/school/faq2/) (по сниппету поисковика; страницу открыть не удалось).
- Открытый API с документацией на tenderplan.ru/api/doc/ работает с 2021 года — [toolfox.ru](https://toolfox.ru/blog/poisk-tenderov-cherez-agregatory-sravnenie). При этом [pawetta.com](https://pawetta.com/servisy/tenderplan/) утверждает, что API нет. Это противоречит официальной документации, источник, вероятно, устарел.
- Полная OpenAPI 3.0.3-спека (374 пути / 380 операций / 46 тегов) выгружена из Swagger-UI `https://tenderplan.ru/api/doc/`. Все эндпоинты лежат под `https://tenderplan.ru`, префикс `/api/`. ID тендеров и фирм — MongoDB ObjectId (24 hex). GET-методы принимают параметры в query, POST — JSON-тело. Пагинация отличается от раздела к разделу (`page`, `limit/offset`, `cursor`). `components.schemas` пустой, схемы описаны инлайн. — [GitHub MissiaL/tenderplan-api](https://github.com/MissiaL/tenderplan-api), [SKILL.md](https://github.com/MissiaL/tenderplan-api/blob/main/SKILL.md)
- Спека доступна также через индекс Context7 («websites/tenderplan_ru_api_doc») — [context7.com](https://context7.com/websites/tenderplan_ru_api_doc)
- Сторонний коннектор MindCloud заявляет чтение тендеров, тендерных документов, организаций, РНП, меток, ключей, уведомлений, пользователей — [mindcloud.co](https://mindcloud.co/docs/universal/rest/tenderplan/latest) (по сниппету; это не официальный ресурс). Есть и no-code-коннектор Albato «Тендерплан Api» — [albato.ru](https://albato.ru/app-tenderplan)

**Ключевые эндпоинты (из спеки v3.5.0, в скобках — требуемое право PERMISSION)** — источник: [references/tenderplan-api-openapi.json](https://github.com/MissiaL/tenderplan-api):

*Тендеры (tenders, 32 операции)*
- `GET /api/tenders/get?id=` — полная модель тендера (PERMISSION пустой, подходит и сервисный ключ); `GET /api/tenders/v2/fullinfo?id=` — полная информация о тендере.
- `GET /api/tenders/getlist`, `GET /api/tenders/v2/getlist` (relations:read) — короткие модели тендеров «по фильтру» внутри аккаунта. Параметры: `key` (ID ключа), `mark` (ID метки), `users` (ответственный), `placingWay`, `from/toSubmissionCloseDateTime`, `isActual`, `isRead`, `isChanged`, `isDeleted`, `smp`, `kind` (0 тендер / 1 план-график / 2 запрос цен), `q` (по названию, номеру, классификаторам), `page`.
- `POST /api/tenders/getmanyshort`, `POST /api/tenders/getmanydata` (relations:read) — пакетно по списку ID.
- `POST /api/tenders/cursor/create` + `GET /api/tenders/cursor/get?cursor=&noack=&json=` (resources:external) — курсорная выдача тендеров по фильтру. В фильтре есть `kinds`, `types` (площадки), `placingWays`, `regions`, `publicationDateTime` и др. Параметр `noack` означает «подтверждение получения данных», то есть это потоковая pull-лента. Для инкрементальной синхронизации это самый подходящий механизм.
- Сопутствующие данные (resources:external): `/api/tenders/info`, `/v2/info`, `/protocols`, `/contracts`, `/stages`, `/explanations` (разъяснения), `/complaints` (жалобы), `/bankguarantees`, `/rnp`, у каждого есть свой `/attachments`.
- `GET /api/tenders/v2/highlight` (resources:personal) — подсветка слов, по которым ключи нашли тендер.

*Поиск и фильтры*: `POST /api/search/list`, `/api/search/v2/list` (resources:personal), `GET /api/search/tender` (resources:external), `POST /api/search/preview`; сохранённые фильтры: `/api/searchfilters/(v2/)get|getall|add|update|remove` (user:read / user:write).

*Ключи («ключи» = сохранённые поисковые запросы, 14 операций)*: `/api/keys/getall|get|getkeywords|count|bin`, `add|update|update/all|remove|restore|request` (keys:read / keys:write), аналитика `POST /api/keys/analytics/base|list|rest`.

*Метки (избранное/статусы воронки, 15)*: `/api/marks/getall|get|count|bin|planned/sum`, `add|update|update/settings|remove|restore` (marks:read / marks:write), аналитика `/api/marks/analytics/(v2/)base|list|rest`.

*Relations (привязка тендеров к меткам, ключам и ответственным)*: `POST /api/relations/marks/add|remove|set`, `/relations/users/add|remove|set`, `/relations/read|unread|remove|restore` (relations:write), `POST /api/relations/v2/list`, аналитика. Через эти методы внешняя система может **писать в Тендерплан**: ставить метку, назначать ответственного, отмечать прочитанным.

*Комментарии (12)*: `GET /api/comments/getall` (по ID тендера), `get`, `getmany`; `POST /api/comments/add|update|remove|restore|pin|unpin|setread|addreaction|deletereaction` (comments:read / comments:write). Удобный канал, чтобы класть резюме от LLM прямо в карточку тендера.

*Задачи и чек-листы*: `/api/tasks/getall|getmany|add|update|complete|remove|restore|setorder|setread` (tasks:read / tasks:write); `/api/checklists/get|getall|add|apply|applyMany|update|remove|setorder`.

*Таблица себестоимости (objectTable)*: `/api/objectTable/get|upsert|share`, шаблоны `/template/*` — кастомные расчётные таблицы на тендере.

*Аналитика по заказчикам и конкурентам*: `POST /api/customers/list`, `/customers/v2/list`, `/customers/(v2/)analytics/base|compare|rest` (resources:personal); `GET /api/organizations/get|getshort|getmanyshort|search|suggestions|getcontacts`, `/organizations/data/egrul|rnp|acts|acts/stats|bankguarantees`, `POST /api/organizations/graphics/customer|participant`, `/organizations/requisites` (resources:external); РНП `/api/rnp/(v2/)get|getlist|search`; акты `/api/acts/get|getlist`.

*Прочее*: `/api/notifications/(v2/)getlist|count|readall`; `/api/calendar/v2/events|csv|ics` и публичная ICS-ссылка `/api/calendar/v2/ics/{token}`; `/api/info/firm|user|prices|roles|v2/rights`; `/api/telegram/check|integrate|update|deactivate`; `/api/integrations/list|authorize|revoke` (private); разделы `lawyers` (25), `partners`, `firms`, `users`, `invites`, `products`, `payers`, `orders`, `business-calendar`, `csi-feedback`.

### Inferences
- Для 1С/LLM-пайплайна разумная схема такая: забирать новые тендеры по ключам через `tenders/getlist?key=` (или `cursor/create` + `cursor/get`), подтягивать карточку через `tenders/get` и вложения через `tenders/attachments`, а результат LLM возвращать через `comments/add`, `relations/marks/set` и `tasks/add`.
- `getlist` работает в контексте аккаунта (ключи, метки), а `cursor/*` — по «глобальным» фильтрам (регион, площадка, способ размещения). Это выведено из параметров, явной формулировки в документации нет.

### Gaps
- Схемы ответов в выгруженной спеке пустые (`responses: {}`), поэтому полей JSON-модели тендера (номер ЕИС, НМЦК, ОКПД2, заказчик ИНН и т.п.) отсюда не видно. Нужно смотреть живой Swagger или сделать тестовый запрос.
- Не удалось открыть сам tenderplan.ru/api/doc/ и проверить, совпадает ли актуальная версия с 3.5.0 (на август 2026).

## 2. Аутентификация, лимиты, тарифы с доступом к API, цены (2025–2026)

### Takeaway
Авторизация через OAuth 2.0 (Authorization Code или Client Credentials) либо через PAT из личного кабинета. Токен передаётся как `Authorization: Bearer`, права задаются гранулярными scope, доступ можно привязать к IP. Лимиты: 100 запросов за 10 с и 500 за 60 с; отдельно 60/мин на getList и 300/мин на tenders/get; при превышении — HTTP 429. Официальной информации о том, на каких тарифах доступен API, я не нашёл. Цены тарифов: от 11 500 ₽ за 3 месяца до 70 000 ₽ за 24 месяца (официальный FAQ, по сниппету).

### Cited Findings
- Протокол OAuth 2.0, два flow: Authorization code (ключ пользователя, запросы от его лица с сервера) и Client credentials (сервисный ключ приложения). Ключ пользователя можно также получить, создав PAT в личном кабинете. Сервисный ключ нужен для методов с правом `resources:external` (например, acts/get), его можно получить и в настройках приложения. Перевыпуск аннулирует старый ключ. Сервисный ключ можно использовать только на сервере. Доступ можно ограничить по IP (список задаётся на странице приложения, по умолчанию привязки нет). — [oauth.md (копия info.description официальной спеки)](https://github.com/MissiaL/tenderplan-api)
- Формат: заголовок `Authorization: Bearer <token>`. Пример `GET https://tenderplan.ru/api/info/firm`. — там же
- Токен-эндпоинт: `POST https://tenderplan.ru/auth/client/token` (`grant_type=client_credentials&client_id=…&client_secret=…`), авторизация пользователя — `/auth/client/authorize` — [SKILL.md](https://github.com/MissiaL/tenderplan-api/blob/main/SKILL.md)
- Права (scope): `comments:read|write`, `resources:external` (данные тендеров, актов, БГ без пользовательской информации), `resources:personal` (тендеры и аналитика с пользовательской информацией), `firm:read|write`, `user:read|write`, `keys:read|write`, `marks:read|write`, `users:read|write`, `invites:read|write`, `notes:read|write` (заметки о заказчиках и поставщиках), `notifications:read|write`, `partners:read|write`, `relations:read|write`, `calendar:read`. Обобщённое право (например, `comments`) равно read+write. Право `private` для приложений запрещено. В спеке встречаются также `tasks:read|write`, `documents:read|write`, `objectTable:read|write`, `calendar:write`. — [oauth.md](https://github.com/MissiaL/tenderplan-api); спека
- Квоты: не более 100 запросов за 10 с и 500 за 60 с от лица одного пользователя или приложения; getList — не более 60/мин, tenders/get — не более 300/мин; при превышении ответ 429. Для снижения риска попасть в чёрный список рекомендуется Keep-Alive. — [oauth.md](https://github.com/MissiaL/tenderplan-api)
- Тарифы: «В Тендерплане всего 4 тарифа»: 3 мес — 11 500 ₽, 6 мес — 19 500 ₽, 12 мес — 35 000 ₽, 24 мес — 70 000 ₽. На той же странице в schema-разметке указаны другие цены (9 900 ₽ за 3 мес), то есть страница внутренне противоречива. — [FAQ Тендерплан](https://tenderplan.ru/school/faq2/) (по сниппету)
- От 11 500 ₽ за 3 месяца, пробный период 14 дней с полным доступом — [DTF, 2026](https://dtf.ru/id2419219/5230769-luchshie-agregatory-tenderov). Устаревшие цифры (8 900 ₽ за 3 мес / 45 900 ₽ за 24 мес) приводят [startpack.ru](https://startpack.ru/application/tenderplan) и [a2is.ru](https://a2is.ru/catalog/tendery-i-zakupki/tenderplan).
- DTF связывает API с «корпоративным уровнем: от 15 000 ₽ в месяц, API, персональный менеджер, командный доступ» — [DTF](https://dtf.ru/id2419219/5230766-agregatory-tenderov-luchshie-servisy-dlya-poiska-goszakupok). Официально это не подтверждено. Ещё один обзор пишет, что настраиваемые выгрузки и API есть «на старших тарифах (уточняйте у менеджера)» — [toolfox.ru](https://toolfox.ru/services/s/tenderplan).
- В спеке есть `GET /api/info/prices` без требования прав — вероятно, машиночитаемый прайс (содержимое не проверено) — [спека](https://github.com/MissiaL/tenderplan-api)

### Inferences
- Для серверной интеграции «1С ↔ Тендерплан» в рамках одной фирмы проще всего использовать PAT пользователя-интегратора с нужными scope. Регистрация OAuth-приложения нужна для мультиклиентского продукта или для `resources:external` сервисным ключом.
- При лимите 300/мин на tenders/get выгрузка нескольких тысяч карточек в день укладывается в лимиты без проблем. Узкое место — getList (60/мин) при частом опросе.

### Gaps
- Нет официального подтверждения, входит ли API во все 4 тарифа или требует отдельной договорённости. Нет официальной цены «корпоративного» уровня. Нужен запрос в info@tenderplan.ru или к менеджеру.
- Не проверено, требует ли регистрация OAuth-приложения модерации.

## 3. Вебхуки / push, Telegram, email-дайджесты, экспорт (Excel/CSV), CRM-интеграции

### Takeaway
**Вебхуков в публичном API нет**: в спеке v3.5.0 не найдено ни webhook, ни callback-подписок. Новые данные можно получить только pull-опросом (курсор с ack, `notifications/getlist`, `getlist` по ключу). Нативно есть Excel-выгрузка в UI, уведомления (внутренние, email, push), Telegram-уведомления по ключам, бесплатное приложение для Битрикс24 и ICS/CSV-календарь. Методы экспорта в API помечены `private`, то есть недоступны приложениям. Нативной интеграции с amoCRM и 1С не найдено.

### Cited Findings
- В разобранной спеке нет слов webhook/вебхук. Ближайшие механизмы: `POST /api/tenders/cursor/create` + `GET /api/tenders/cursor/get` (параметр `noack` — «необходимость подтверждения получения данных»), `GET /api/notifications/(v2/)getlist` — [спека](https://github.com/MissiaL/tenderplan-api) (собственный анализ файла)
- Экспорт в API: `POST /api/export/search|selection|customer|participant` и `/api/export/v2/search|marks|relation|firm|customer|participant` — все с PERMISSION `private` (для приложений запрещено). SKILL.md описывает раздел export как «экспорт CSV/ICS». — [спека](https://github.com/MissiaL/tenderplan-api), [oauth.md](https://github.com/MissiaL/tenderplan-api)
- Календарь: `GET /api/calendar/v2/csv`, `/api/calendar/v2/ics` (calendar:read) и публичная ICS-ссылка `/api/calendar/v2/ics/{token}` для подписки в любом календаре — [SKILL.md](https://github.com/MissiaL/tenderplan-api/blob/main/SKILL.md)
- Telegram: в API есть `POST /api/telegram/integrate` с телом `{"keys_id": [...]}` — «Ид ключей для выгрузок уведомлений по приходящим тендерам», а также `check|update|deactivate` — [спека](https://github.com/MissiaL/tenderplan-api). Обзор 2026 года называет каналы уведомлений «почта, Telegram, мобильное приложение» — [DTF](https://dtf.ru/id2419219/5230766-agregatory-tenderov-luchshie-servisy-dlya-poiska-goszakupok). Другой обзор указывает развёртывание «Облако + десктопное приложение».
- Excel: «Возможность выгрузки отчетов в Excel имеется» — [FAQ Тендерплан](https://school.tenderplan.ru/school/faq2) (по сниппету). Обзор пишет об экспорте найденных тендеров и отчётов в Excel и PDF — [toolfox.ru](https://toolfox.ru/services/s/tenderplan).
- Уведомления трёх видов (внутренние, email, push), настраиваются в «Настройки → Личные настройки → Уведомления» — [FAQ Тендерплан](https://school.tenderplan.ru/school/faq2) (по сниппету)
- Битрикс24: официальное приложение «Тендерплан» в маркете; выгрузка тендеров выборочно по меткам; загрузка занимает от 2 до 30 минут; интеграция бесплатная; работает только для России; авторизация через Битрикс24 без ввода ключей — [tenderplan.ru/bitrix24](https://tenderplan.ru/bitrix24/), [инструкция](https://tenderplan.ru/bitrix24/instructions/), [маркет Битрикс24](https://www.bitrix24.ru/apps/app/tenderplan.tender/). Сторонние статьи описывают ручную настройку через входящий вебхук Б24 — [b24.org.ru](https://b24.org.ru/integratsiya-tenderplan-s-bitriks24-v-2025/), [spark.ru](https://spark.ru/startup/postov/blog/263698/tenderplan-integratsiya-s-bitriks24-nastrojka-vozmozhnosti-i-preimuschestva).
- amoCRM, Telegram и другие сервисы — через no-code-платформу Albato (коннектор «Тендерплан Api»), а не нативно — [albato.ru](https://albato.ru/app-tenderplan). picktech.ru в общих словах пишет об интеграции «с Битрикс24, amoCRM и другими системами», без деталей — [picktech.ru](https://picktech.ru/product/tenderplan/).
- В API есть раздел `integrations` (`list|authorize|revoke`, PERMISSION private) — вероятно, обслуживает CRM-интеграции из UI — [спека](https://github.com/MissiaL/tenderplan-api)

### Inferences
- «Push» для LLM-пайплайна придётся строить самостоятельно: крон-опрос каждые N минут (курсор или `getlist?key=&isRead=false`), затем `relations/read`, чтобы пометить обработанное. Альтернатива — Telegram-уведомления по ключам, если парсить бота, но это хрупкий путь.
- Готового коннектора к 1С нет. Интеграцию нужно писать: HTTP-сервис или обработка 1С через `HTTPСоединение`, либо прослойка на Python/Node.

### Gaps
- Не подтверждено официально, есть ли у Тендерплана Telegram-бот как продукт (ник, функции) и мобильное приложение.
- Нет данных о формате и содержании email-дайджестов (частота, состав).
- Не найдено ни одного кейса интеграции Тендерплан ↔ 1С.

## 4. Можно ли скачать файлы документации (ТЗ, проект контракта) через API

### Takeaway
Да, но только по одному файлу. `GET /api/tenders/attachments?id=` (resources:external) возвращает массив вложений тендера, а `GET /api/tenders/file?href=` (relations:read) отдаёт сам файл. Выгрузка архивом (`/api/tenders/archive`) помечена `private` и приложениям недоступна. Можно и загружать свои файлы в Тендерплан: `/api/attachments/upload|uploadmany|external`, `POST /api/tenders/documents`.

### Cited Findings
- `GET /api/tenders/attachments` — «Получение массива аттачментов тендера», параметр `id` (resources:external) — [спека](https://github.com/MissiaL/tenderplan-api)
- `GET /api/tenders/file` — «Выгрузка файла тендера», параметр `href` (relations:read) — там же
- `GET /api/tenders/archive?tenderId=` — «Выгрузка файлов тендера одним архивом», PERMISSION `private` — там же
- Отдельные вложения для протоколов, контрактов, стадий контрактов, разъяснений, жалоб и банковских гарантий: `/api/tenders/{protocols|contracts|stages|explanations|complaints|bankguarantees}/attachments` — там же
- Загрузка своих документов: `POST /api/attachments/upload`, `uploadmany` (comments:write), `POST /api/attachments/external` — «Создание аттачмента по внешней ссылке» (documents:write), `POST /api/attachments/external/info` (documents:read), `POST /api/tenders/documents` — «Привязка массива пользовательских аттачментов к тендеру» (firm:write), `GET /api/tenders/mydocuments/attachments` (firm:read) — там же

### Inferences
- Для LLM-разбора ТЗ рабочий цикл такой: `attachments?id=` → для каждого `href` вызвать `tenders/file?href=` → извлечь текст (docx/pdf/xlsx, часто ещё zip/rar и сканы) → LLM → `comments/add`.
- `href` из ответа attachments, скорее всего, — ссылка на файл в ЕИС или на площадке, которую Тендерплан проксирует. Это предположение: схема ответа в спеке пустая.

### Gaps
- Нет схемы ответа attachments (имя файла, тип, размер, источник) и сведений о лимитах на скачивание файлов.
- Нет данных, считается ли `tenders/file` в общей квоте 100/10 с.

## 5. Альтернативы: ЕИС и другие агрегаторы с API (кратко)

### Takeaway
FTP ЕИС (ftp.zakupki.gov.ru) отключён с 01.01.2025. Машиночитаемые данные теперь отдаются только через «сервисы отдачи информации» (SOAP, по токену, требования менялись). Из агрегаторов API заявлено у Seldon (Seldon.API, интеграция с 1С/CRM/ERP), у Контур.Закупок (тариф «Про», по обзорам) и у Мультитендера (документированный API, фокус на банках). По Rostender, ТендерГуру и Госзатратам/clearspending надёжных актуальных данных об API я не нашёл.

### Cited Findings
- ЕИС: с 01.01.2025 информация и документы в машиночитаемом виде доступны исключительно через сервисы отдачи информации, доступ к FTP прекращён — [ЦПОЗ Ставрополь](https://cpoz.stav-zakupki.ru/%D1%81-01-01-2025-%D0%B8%D0%BD%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%86%D0%B8%D1%8F-%D0%B8-%D0%B4%D0%BE%D0%BA%D1%83%D0%BC%D0%B5%D0%BD%D1%82%D1%8B-%D1%80%D0%B0%D0%B7%D0%BC%D0%B5%D1%89%D0%B5%D0%BD%D0%BD/), [Telegram-канал ГИС ЕИС](https://t.me/s/gis_eiszakupki?after=1965), [CNews, 2025-01-10](https://www.cnews.ru/news/top/2025-01-10_rossijskie_vlasti_vveli)
- Технически это SOAP/XML, доступ по токену ЕИС (практический разбор на Python) — [Хабр, 2024–2025](https://habr.com/ru/articles/869934/). Источники противоречат друг другу по условиям доступа: «без регистрации, лимит 5 000 запросов/час» — [TenChat](https://tenchat.ru/media/2773662-ftpserver-v-yeis-otklyuchat-s-1-yanvarya-2025-goda-kak-teper-poluchat-dannyye); «нужен токен ЕИС через Госуслуги» — [GitHub gnb-tenders](https://github.com/Nickolas1213/gnb-tenders); на форуме КриптоПро обсуждали stunnel и ГОСТ-TLS — [cryptopro.ru](https://cryptopro.ru/forum2/default.aspx?g=posts&t=23826). Адреса сервисов: int44/int223.zakupki.gov.ru (по TenChat).
- Seldon.API: «интеграция закупок в CRM», связка с 1С, SAP, CRM, ERP — [seldon.site](https://seldon.site/%D0%BE%D0%BD%D0%BB%D0%B0%D0%B9%D0%BD-%D1%81%D0%B5%D1%80%D0%B2%D0%B8%D1%81%D1%8B-seldon/api/). Цены по обзорам: Seldon Pro от 35 000 ₽/год, Enterprise от 25 000 ₽/мес — [DTF](https://dtf.ru/id2419219/5230769-luchshie-agregatory-tenderov)
- Контур.Закупки: API на тарифе «Про»; цены по обзорам расходятся (≈41 760–67 000 ₽/год) — [toolfox.ru](https://toolfox.ru/blog/poisk-tenderov-cherez-agregatory-sravnenie), [DTF](https://dtf.ru/id2419219/5230769-luchshie-agregatory-tenderov)
- Мультитендер: публичная документация API (например, 44-ФЗ contracts / monitor-supplier, получение API-ключа) — [api-docs.multitender.ru](https://api-docs.multitender.ru/en/reference/44fz/contracts/monitor-supplier/), [install-and-setup](https://api-docs.multitender.ru/en/install-and-setup/)
- Saby (СБИС) публикует tenders API — [saby.ru/tenders_api](https://saby.ru/tenders_api) (содержимое не проверено)
- Rostender: тарифы на сайте не опубликованы, рассчитываются индивидуально; данных об API нет — [toolfox.ru](https://toolfox.ru/services/tendery-i-zakupki/agregatory-tenderov) (по сниппету)
- Скреперы ЕИС как сервис: Apify-актор «zakupki.gov.ru Tender Scraper & Monitor (44-ФЗ/223-ФЗ)» — [apify.com](https://apify.com/isolovyev/zakupki-tender-monitor/api)

### Inferences
- По сравнению с альтернативами у Тендерплана один из самых полных и открыто документированных API на рынке. Он поддерживает и запись (комментарии, метки, задачи), поэтому менять поставщика ради API, судя по всему, не нужно. Главные минусы — нет вебхуков и экспорт приватный.
- ЕИС напрямую имеет смысл подключать как резервный и бесплатный источник первичных XML и документов, но порог входа высокий: токен, SOAP, меняющиеся правила.

### Gaps
- Не найдено актуальных (2026) данных об API у ТендерГуру, Тендерпро, Госзатрат/clearspending (проект clearspending, вероятно, не обновляется — не проверено).
- Цены API у Rostender, Мультитендера и Saby не найдены.
- Актуальные на конец 2026 года правила получения токена ЕИС не проверены по первоисточнику (zakupki.gov.ru недоступен из сессии и не искался напрямую).
