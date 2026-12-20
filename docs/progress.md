В рамках ЛБ1 был создан шаблон React с TypeScript с помощью сервиса Vite. На первом этапе была создана заготовка web-приложения, которая была отредактирована, оставлены только необходимые элементы. Выбраны шрифты и цвета будущей заглавной страницы.
«В ЛР 5 мы перенесли справочник жанров из локального JSON в Supabase: создали проект, прописали URL и publishable key в .env.local, описали таблицы genres и books с ключами и ограничениями в миграции, заполнили жанры через seed.sql с UPSERT. Настроили RLS: забрали все права у anon и authenticated, выдали только SELECT на genres с политикой using (true), а books оставили закрытой. Создали единый клиент в lib/supabase.ts, переписали getGenres на supabase.from('genres'), сохранив parseGenres, хук useGenres и состояния загрузки/ошибки
В ЛР 6 добавили авторизацию и перенесли книги в БД. Создали вторую миграцию: owner_id default auth.uid(), GRANT для authenticated, четыре политики RLS для CRUD с USING и WITH CHECK. Написали useAuth с состояниями checking/guest/authenticated, подпиской onAuthStateChange и восстановлением сессии через getSession. Сделали AuthPage с signUp и signInWithPassword, RequireAuth для защиты маршрутов, кнопку выхода в AppLayout. Сервис books.ts выполняет CRUD через Supabase и преобразует snake_case ↔ camelCase; owner_id не передается из клиента. В App.tsx убрали initialBooks, загружаем книги только для авторизованного пользователя и очищаем список при выходе или смене аккаунта. Форма и страницы стали асинхронными: pending, submitError, блокировка кнопки и сохранение черновика при ошибке. Проверили двумя аккаунтами: RLS не дает B читать, менять, удалять или подменять owner_id строк A».
ЛБ7:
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