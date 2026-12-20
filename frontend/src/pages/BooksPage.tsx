import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { BookCard } from '../components/BookCard'
import { BookFiltersForm } from '../components/BookFiltersForm'
import { getBooks } from '../services/books'
import { useGenres } from '../hooks/useGenres'
import type { Book } from '../types/book'
import type { BookFilters } from '../types/filters'
import { emptyBookFilters } from '../types/filters'

export function BooksPage() {
  const [filters, setFilters] = useState<BookFilters>(emptyBookFilters)
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { load } = useGenres()
  const genres = load.status === 'success' ? load.data : []

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    getBooks(filters)
      .then((data) => { if (active) setBooks(data) })
      .catch((e: unknown) => {
        if (active) setError(e instanceof Error ? e.message : 'Ошибка загрузки')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [filters])

  const hasFilters =
    filters.query !== '' ||
    filters.status !== 'all' ||
    filters.genreId !== 'all'

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
        <h1>Мои книги</h1>
        <Link to="/books/new">Добавить книгу</Link>
      </div>

      <BookFiltersForm
        value={filters}
        genres={genres}
        pending={loading}
        onApply={setFilters}
      />

      {loading && <p role="status">Загружаем книги...</p>}
      {error && (
        <div>
          <p role="alert" style={{ color: 'red' }}>{error}</p>
          <button type="button" onClick={() => setFilters({ ...filters })}>
            Повторить
          </button>
        </div>
      )}

      {!loading && !error && books.length === 0 && (
        hasFilters ? (
          <div>
            <p>По выбранным фильтрам ничего не найдено.</p>
            <button type="button" onClick={() => setFilters(emptyBookFilters)}>
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <p>В библиотеке пока нет книг. Добавьте первую!</p>
        )
      )}

      {!loading && !error && books.length > 0 && (
        <div className="book-list">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </section>
  )
}