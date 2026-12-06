import {useState} from 'react'
import { Link } from 'react-router'
import type { Book, BookStatus } from '../types/book'
import { BookCard } from '../components/BookCard'

type BooksPageProps = {
  books: Book[]
}

export function BooksPage({ books }: BooksPageProps) {

const [statusFilter, setStatusFilter] = useState<BookStatus | 'all'>('all')


const visibleBooks = books.filter((book) => {
if (statusFilter === 'all') return true
    return book.status === statusFilter
})

const isLibraryEmpty = books.length === 0

const isFilterEmpty = !isLibraryEmpty && visibleBooks.length === 0

 return (
 <section>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
 <h1>Мои книги</h1>
 <Link to="/books/new">Добавить книгу</Link>
 </div>

      {/* 3. Панель фильтрации */}
      <div style={{ margin: '20px 0', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <label htmlFor="status-filter">Фильтр по статусу:</label>
        <select
          id="status-filter"
          value={statusFilter}
          onChange={(e) => {
            const value = e.target.value
            // Проверка для TypeScript, чтобы он не ругался
            if (value === 'all' || value === 'in_progress' || value === 'done') {
              setStatusFilter(value)
            }
          }}
        >
          <option value="all">Все книги</option>
          <option value="in_progress">В процессе</option>
          <option value="done">Прочитано</option>
        </select>

        {/* Кнопка сброса фильтра (появляется, если выбран не 'all') */}
        {statusFilter !== 'all' && (
          <button type="button" onClick={() => setStatusFilter('all')}>
            Сбросить фильтр
          </button>
        )}
      </div>

      {/* 4. Вывод списка или пустых состояний */}
      {isLibraryEmpty ? (
        <p>В библиотеке пока нет книг. Добавьте первую!</p>
      ) : isFilterEmpty ? (
        <div>
          <p>По выбранному фильтру ничего не найдено.</p>
          <button type="button" onClick={() => setStatusFilter('all')}>
            Сбросить фильтр
          </button>
        </div>
      ) : (
        <div className="book-list">
          {/* ВАЖНО: мапим visibleBooks, а не books! */}
          {visibleBooks.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </section>
  )
}