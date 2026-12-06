import { Link, useParams, useNavigate } from 'react-router' // Добавили useNavigate
import type { Book } from '../types/book'

type BookDetailsPageProps = {
  books: Book[]
  onDelete: (id: string) => void
}

export function BookDetailsPage({ books, onDelete }: BookDetailsPageProps) {
  const { id } = useParams()
  const navigate = useNavigate() // Инициализируем хук ДО условий (правило хуков)

  const book = books.find((item) => item.id === id)

  if (!book) {
    return (
      <section>
        <h1>Книга не найдена</h1>
        <Link to="/books">К списку книг</Link>
      </section>
    )
  }

  return (
    <section>
      <h1>{book.title}</h1>
      <p>Автор: {book.author}</p>
      <p>Жанр: {book.genre}</p>
      <p>Срок: {book.dueDate}</p>
      <p>Прочитано: {book.progress} из {book.totalPages}</p>

      <div style={{ marginTop: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <Link to="/books">К списку книг</Link>
        <Link to={`/books/${book.id}/edit`}>Редактировать</Link>
        
        {/* Кнопка удаления */}
        <button 
          type="button" 
          className="btn-danger"
          onClick={() => {
            // Здесь используем переменную book, которая уже найдена
            if (window.confirm(`Удалить книгу «${book.title}»?`)) {
              onDelete(book.id)
              navigate('/books', { replace: true }) // Заменили onNavigate на navigate
            }
          }}
          style={{ color: 'red' }} // Чтобы кнопка визуально выделялась
        >
          Удалить
        </button>
      </div>
    </section>
  )
}