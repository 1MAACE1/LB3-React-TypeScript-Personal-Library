# API (Лабораторная работа 8)

Базовый URL локально: `http://localhost:3000`  
Формат успешного ответа: `{ "data": ... }`  
Формат ошибки: `{ "error": { "code": "...", "message": "..." } }`

> На этом этапе API не читает Supabase и не хранит данные.  
> Он принимает уже загруженный в браузере набор записей и возвращает сводку.

---

## GET /api/health

Проверка доступности сервера.

**Успех:**
```json
200
{ "status": "ok" }


--- 

## POST /api/summary/books
Принимает массив книг (только поля status и dueDate) и возвращает сводку.

Body:

json
{
  "items": [
    { "status": "in_progress", "dueDate": "2026-09-30" },
    { "status": "done", "dueDate": "2026-09-20" }
  ]
}
Успех:

json
200
{
  "data": {
    "total": 2,
    "reading": 1,
    "completed": 1,
    "overdue": 0
  }
}
Ошибка валидации (не объект, items не массив, неверные поля, больше 500 элементов):
400
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Проверьте поля элементов"
  }
}
Неизвестный вид сводки (kind не books):
404
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Вид сводки не найден"
  }
}
Неизвестный маршрут
404
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Маршрут не найден"
  }
}
Внутренняя ошибка
500
{
  "error": {
    "code": "INTERNAL_ERROR",
    "message": "Ошибка сервера"
  }
}
