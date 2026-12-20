import { useEffect, useState } from 'react'
import { Link, useParams, useNavigate } from 'react-router'
import { getBookById } from '../services/books'
import { BookForm } from '../components/BookForm'
import type { Book, BookDraft } from '../types/book'

type EditBookPageProps = {
  onUpdate: (id: string, draft: BookDraft) => Promise<void>
}

export function EditBookPage({ onUpdate }: EditBookPageProps) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [book, setBook] = useState<Book | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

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

  const initialValues: BookDraft = {
    title: book.title,
    author: book.author,
    genre: book.genre,
    dueDate: book.dueDate,
    status: book.status,
    progress: book.progress,
    totalPages: book.totalPages,
  }

  return (
    <section>
      <h1>Редактирование книги</h1>
      <BookForm
        key={book.id}
        initialValues={initialValues}
        onSave={async (draft) => {
          await onUpdate(book.id, draft)
          navigate(`/books/${book.id}`)
        }}
        onCancel={() => navigate(`/books/${book.id}`)}
      />
    </section>
  )
}