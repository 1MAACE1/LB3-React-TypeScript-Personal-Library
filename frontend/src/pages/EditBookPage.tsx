import { Link, useParams, useNavigate } from 'react-router'
import type { Book, BookDraft } from '../types/book'
import { BookForm } from '../components/BookForm'

type EditBookPageProps = {
  books: Book[]
  onUpdate: (id: string, draft: BookDraft) => void
}

export function EditBookPage({ books, onUpdate }: EditBookPageProps) {
  const { id } = useParams()
  const navigate = useNavigate()

  // 2. Находим нужную книгу в общем списке
  const book = books.find((item) => item.id === id)

  // 3. Если книги с таким id нет — показываем ошибку
  if (!book) {
    return (
      <section>
        <h1>Книга не найдена</h1>
        <Link to="/books">К списку книг</Link>
      </section>
    )
  }

  // 4. Формируем начальные значения для формы из найденной книги
  const initialValues: BookDraft = {
    title: book.title,
    author: book.author,
    genre: book.genre,
    dueDate: book.dueDate,
    status: book.status, // не забудьте, что мы добавили это поле в типы
    progress: book.progress,
    totalPages: book.totalPages,
  }

  return (
    <section>
      <h1>Редактирование книги</h1>
      
      <BookForm 
        key={book.id} // <--- ВАЖНО! Об этом ниже
        initialValues={initialValues} 
        onSave={(draft) => {
          onUpdate(book.id, draft)
          navigate(`/books/${book.id}`) // Возвращаемся на страницу книги
        }} 
        onCancel={() => navigate(`/books/${book.id}`)} // Отмена возвращает назад
      />
    </section>
  )
}