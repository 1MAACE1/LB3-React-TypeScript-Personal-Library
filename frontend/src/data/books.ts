 import type { Book } from '../types/book.ts'

 export const books: Book[] =
 [
    
  { id: '1', title: 'Чистый код', author: 'Роберт Мартин', progress: 120, totalPages: 464, dueDate: '2026-02-15', genre:'Прикладные', status: 'in_progress' },
  { id: '2', title: 'Атомные привычки', author: 'Джеймс Клир', progress: 80, totalPages: 320, dueDate: '2026-02-28', genre:'Мотивационные', status: 'in_progress'},
  { id: '3', title: 'Дюна', author: 'Фрэнк Герберт', progress: 250, totalPages: 688, dueDate: '2026-03-10', genre:'Фантастика', status: 'in_progress' },
  { id: '4', title: 'Гарри Поттер и философский камень', author: 'Дж. К. Роулинг', progress: 432, totalPages: 432, dueDate: '2026-01-30', genre:"Приключения", status: 'done' },

 ]