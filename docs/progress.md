В рамках ЛБ1 был создан шаблон React с TypeScript с помощью сервиса Vite. На первом этапе была создана заготовка web-приложения, которая была отредактирована, оставлены только необходимые элементы. Выбраны шрифты и цвета будущей заглавной страницы.
«В ЛР 5 мы перенесли справочник жанров из локального JSON в Supabase: создали проект, прописали URL и publishable key в .env.local, описали таблицы genres и books с ключами и ограничениями в миграции, заполнили жанры через seed.sql с UPSERT. Настроили RLS: забрали все права у anon и authenticated, выдали только SELECT на genres с политикой using (true), а books оставили закрытой. Создали единый клиент в lib/supabase.ts, переписали getGenres на supabase.from('genres'), сохранив parseGenres, хук useGenres и состояния загрузки/ошибки
В ЛР 6 добавили авторизацию и перенесли книги в БД. Создали вторую миграцию: owner_id default auth.uid(), GRANT для authenticated, четыре политики RLS для CRUD с USING и WITH CHECK. Написали useAuth с состояниями checking/guest/authenticated, подпиской onAuthStateChange и восстановлением сессии через getSession. Сделали AuthPage с signUp и signInWithPassword, RequireAuth для защиты маршрутов, кнопку выхода в AppLayout. Сервис books.ts выполняет CRUD через Supabase и преобразует snake_case ↔ camelCase; owner_id не передается из клиента. В App.tsx убрали initialBooks, загружаем книги только для авторизованного пользователя и очищаем список при выходе или смене аккаунта. Форма и страницы стали асинхронными: pending, submitError, блокировка кнопки и сохранение черновика при ошибке. Проверили двумя аккаунтами: RLS не дает B читать, менять, удалять или подменять owner_id строк A».
## ЛБ7:
1. Уточнили связь books → genres (новая миграция)
- Пересоздали внешний ключ books.genre_id → genres.id с явным поведением:
* ON UPDATE CASCADE — при смене id жанра ссылки в книгах обновятся;
* ON DELETE RESTRICT — нельзя удалить жанр, пока на него ссылаются книги.

- Добавили индексы:
* books_owner_status_idx на (owner_id, status) — для фильтра по статусу;
* books_genre_id_idx на (genre_id) — для фильтра по жанру.
- Старые миграции не редактировали — создали новую.

2. Тип фильтров
- Создали BookFilters с тремя параметрами: query (текст), status (статус), genreId (жанр).

- Экспортировали emptyBookFilters — исходное состояние фильтров.

3. Запрос с join и фильтрами в services/books.ts
- В BookRow добавили вложенный объект genres: { id, name } | null.

- В bookColumns добавили genres(id, name) — теперь один запрос возвращает книгу вместе с названием жанра.

- В fromRow преобразуем genres?.name в genreName.

- getBooks(filters) собирает запрос динамически:
    * -query → .or('title.ilike.%...%,author.ilike.%...%');
    * -status → .eq('status', ...);
    * --genreId → .eq('genre_id', ...);
    *all и пустая строка в БД не отправляются.
- CRUD-функции (createBook, updateBook, deleteBook) остались рабочими.

4. Панель фильтров BookFiltersForm
- Хранит черновик фильтров (draft) отдельно от применённых.
- Кнопка «Применить» вызывает onApply (запрос уходит только по нажатию, а не на каждую букву).
- Кнопка «Сбросить» устанавливает emptyBookFilters и сразу применяет.
- Поля имеют label, кнопки блокируются на время запроса.

5. Обновление BooksPage
- Хранит применённые фильтры в состоянии, вызывает getBooks(filters) в useEffect.
- Различает три состояния:

* loading — «Загружаем книги...»;
* error — сообщение и кнопка «Повтор`ить»;
* пустой результат: если hasFilters — «по фильтрам ничего не найдено» + сброс; если фильтров нет — «книг пока нет».

- Карточки получают genreName из join.

6. Обновление типов и карточки
- В Book добавили genreName?: string.

- В BookCard показываем book.genreName ?? book.genre.

## ЛБ8
1. Создан отдельный backend-пакет
- В корне репозитория появилась папка backend со своим package.json, package-lock.json, tsconfig.json и папкой src.
- Установлены зависимости express и cors, а также dev-зависимости: typescript, tsx, @types/node, @types/express, @types/cors.
- Настроены ESM-модули ("type": "module"), строгий TypeScript (strict: true, module: NodeNext) и скрипты: dev, typecheck, build, start, test.
2. Реализован сервер Express (backend/src/index.ts)
- Настроено CORS с origin из переменной FRONTEND_ORIGIN (по умолчанию http://localhost:5173) и разрешёнными методами GET, POST.
- Подключён express.json({ limit: '100kb' }) для разбора JSON и ограничения размера тела.
- Маршрут GET /api/health возвращает { "status": "ok" }.
- Маршрут POST /api/summary/:kind:
* принимает только kind === 'books', иначе возвращает 404;
* валидирует тело через parseSummaryBody (объект, items — массив до 500 элементов, у каждого элемента корректные status и dueDate);
* вычисляет сводку и возвращает { data: { total, reading, completed, overdue } }.
- Добавлен обработчик 404 для неизвестных маршрутов с единым форматом { error: { code, message } }.
- Добавлен общий обработчик ошибок с четырьмя аргументами: HttpError → свой статус и код, ошибка парсинга JSON → 400, остальные ошибки → 500 без stack trace.
- Порт берётся из process.env.PORT ?? 3000.
3. Чистая функция сводки и валидация (backend/src/summary.ts)
- Типы SummaryBook (status, dueDate) и BookSummary (total, reading, completed, overdue).
- Функция calculateBookSummary(items, today) — чистая, не зависит от Express, принимает опорную дату today аргументом:
* total — всего книг;
* reading — status === 'in_progress';
* completed — status === 'done';
* overdue — не завершённые и dueDate < today (сравнение строк ISO YYYY-MM-DD).
- Класс HttpError для ошибок с HTTP-статусом и кодом.
- Функция isSummaryBook — type guard, проверяет status и dueDate (null или строка формата YYYY-MM-DD).
- Функция parseSummaryBody — проверяет, что тело — объект, items — массив до 500 элементов, и все элементы проходят isSummaryBook.
4. Автоматические проверки (backend/src/summary.test.ts)
- Тесты через встроенный node:test и node:assert/strict:
* пустой список → все нули;
* граничный случай: dueDate === today не считается просроченным, завершённые книги не считаются просроченными.
- Скрипт npm test собирает проект и запускает тесты.
5. Подключение frontend к API
- В frontend/.env.local и frontend/.env.example добавлена переменная VITE_API_BASE_URL=http://localhost:3000.
- Создан сервис frontend/src/services/summary.ts:
* функция getBookSummary(items) делает POST на ${apiBaseUrl}/api/summary/books;
* отправляет только status и dueDate каждой книги (без owner_id, email и токенов);
* проверяет response.ok, разбирает { data } или выбрасывает ошибку с сообщением из { error.message }.
- Создана страница SummaryPage.tsx:
* кнопка «Рассчитать» вызывает getBooks (актуальный список из Supabase) и getBookSummary;
* три состояния: ещё не считали, идёт расчёт (pending), результат или ошибка;
* при остановленном backend показывает ошибку, а CRUD через Supabase продолжает работать.
- В App.tsx добавлен защищённый маршрут /summary (внутри RequireAuth), в AppLayout — ссылка «Сводка».
6. Документация и фиксация
- Создан docs/api.md с описанием маршрутов GET /api/health, POST /api/summary/books, форматов успеха и ошибок (400/404/500).
- Обновлены README.md и docs/progress.md (два процесса, порты, переменные, сценарий проверки).
- Проверено: npm run typecheck, npm test, npm run build в backend и npm run build во frontend.
- Сделан коммит Lab 8: add summary API.
