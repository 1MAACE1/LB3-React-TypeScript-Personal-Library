import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './app/AppLayout'
import { useAuth } from './hooks/useAuth'
import { getBooks, createBook, updateBook, deleteBook } from './services/books'
import type { Book, BookDraft } from './types/book'
import { AuthPage } from './pages/AuthPage'
import { BooksPage } from './pages/BooksPage'
import { NewBookPage } from './pages/NewBookPage'
import { BookDetailsPage } from './pages/BookDetailsPage'
import { EditBookPage } from './pages/EditBookPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RequireAuth } from './components/RequireAuth'
import './App.css'

export default function App() {
  const auth = useAuth()
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(false)

  // Загрузка книг при смене пользователя
  useEffect(() => {
    if (auth.status !== 'authenticated') {
      setBooks([])
      return
    }
    let active = true
    setLoading(true)
    getBooks()
      .then((data) => { if (active) setBooks(data) })
      .catch(() => { if (active) setBooks([]) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [auth.status === 'authenticated' ? auth.session.user.id : null])

  async function handleCreate(draft: BookDraft): Promise<string> {
    const created = await createBook(draft)
    const updated = await getBooks()
    setBooks(updated)
    return created.id
  }

  async function handleUpdate(id: string, draft: BookDraft): Promise<void> {
    await updateBook(id, draft)
    setBooks(await getBooks())
  }

  async function handleDelete(id: string): Promise<void> {
    await deleteBook(id)
    setBooks(await getBooks())
  }

  return (
    <Routes>
     <Route element={<AppLayout auth={auth} />}>
  <Route index element={<Navigate to="/books" replace />} />
  <Route path="auth" element={<AuthPage />} />
  <Route element={<RequireAuth auth={auth} />}>
    <Route path="books" element={<BooksPage books={books} loading={loading} />} />
          <Route path="books/new" element={<NewBookPage onCreate={handleCreate} />} />
          <Route path="books/:id" element={<BookDetailsPage books={books} onDelete={handleDelete} />} />
          <Route path="books/:id/edit" element={<EditBookPage books={books} onUpdate={handleUpdate} />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}