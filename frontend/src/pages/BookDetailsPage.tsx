import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router'
import { getBookById } from '../services/books'
import type { Book } from '../types/book'

type BookDetailsPageProps = {
  onDelete: (id: string) => Promise<void>
}

export function BookDetailsPage({ onDelete }: BookDetailsPageProps) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    if (!id) return
    let active = true
    setLoading(true)
    setError('')
    getBookById(id)
      .then((data) => { if (active) setBook(data) })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : 'Ошибка загрузки')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [id])

  if (loading) return <p role="status">Загружаем книгу...</p>
  if (error) return <p role="alert" style={{ color: 'red' }}>{error}</p>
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
      <p>Жанр: {book.genreName ?? book.genre}</p>
      <p>Срок: {book.dueDate}</p>
      <p>Прочитано: {book.progress} из {book.totalPages}</p>

      {deleteError && <p role="alert" style={{ color: 'red' }}>{deleteError}</p>}

      <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
        <Link to="/books">К списку книг</Link>
        <Link to={`/books/${book.id}/edit`}>Редактировать</Link>
        <button
          type="button"
          className="btn-danger"
          disabled={pending}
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
        >
          {pending ? 'Удаление...' : 'Удалить'}
        </button>
      </div>
    </section>
  )
}