import { Link, useParams, useNavigate } from 'react-router' // Добавили useNavigate
import type { Book } from '../types/book'
import { useState } from 'react'



type BookDetailsPageProps = {
  books: Book[]
  onDelete: (id: string) => Promise<void>  // было: void
}

export function BookDetailsPage({ books, onDelete }: BookDetailsPageProps) {
  const [pending, setPending] = useState(false)
  const [deleteError, setDeleteError] = useState('')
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

       {deleteError && <p role="alert" style={{ color: 'red' }}>{deleteError}</p>}

      <div style={{ marginTop: '20px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <Link to="/books">К списку книг</Link>
        <Link to={`/books/${book.id}/edit`}>Редактировать</Link>
        
        {/* Кнопка удаления */}
         <button 
          type="button" 
          className="btn-danger"
          onClick={async () => {
            if (!window.confirm(`Удалить книгу «${book.title}»?`)) return
            setPending(true)
            setDeleteError('')
            try {
              await onDelete(book.id)
              navigate('/books', { replace: true })
            } catch (e: unknown) {
              setDeleteError(e instanceof Error ? e.message : 'Не удалось удалить книгу.')
            } finally {
              setPending(false)
            }
          }}
          disabled={pending}
        >
          Удалить
        </button>
      </div>
    </section>
  )
}