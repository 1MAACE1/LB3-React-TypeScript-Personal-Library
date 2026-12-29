import { Navigate, Route, Routes } from 'react-router'
import { AppLayout } from './app/AppLayout'
import { useAuth } from './hooks/useAuth'
import { updateBook, deleteBook, createBookViaApi } from './services/books'
import type { BookDraft } from './types/book'
import { AuthPage } from './pages/AuthPage'
import { SummaryPage } from './pages/SummaryPage'
import { BooksPage } from './pages/BooksPage'
import { NewBookPage } from './pages/NewBookPage'
import { BookDetailsPage } from './pages/BookDetailsPage'
import { EditBookPage } from './pages/EditBookPage'
import { NotFoundPage } from './pages/NotFoundPage'
import { RequireAuth } from './components/RequireAuth'
import './App.css'

export default function App() {
  const auth = useAuth()
  
  async function handleCreate(draft: BookDraft): Promise<string> {
  if (auth.status !== 'authenticated') throw new Error('Требуется вход')
  const created = await createBookViaApi(draft, auth.session.access_token)
  return created.id
  }

  async function handleUpdate(id: string, draft: BookDraft): Promise<void> {
    await updateBook(id, draft)
  }

  async function handleDelete(id: string): Promise<void> {
    await deleteBook(id)
  }

  return (
    <Routes>
      <Route element={<AppLayout auth={auth} />}>
      <Route path="summary"element={<SummaryPage accessToken={auth.status === 'authenticated' ? auth.session.access_token : ''} />}/>
        <Route index element={<Navigate to="/books" replace />} />
        <Route path="auth" element={<AuthPage />} />
        <Route element={<RequireAuth auth={auth} />}>
          <Route path="books" element={<BooksPage />} />
          <Route path="books/new" element={<NewBookPage onCreate={handleCreate} />} />
          <Route path="books/:id" element={<BookDetailsPage onDelete={handleDelete} />} />
          <Route path="books/:id/edit" element={<EditBookPage onUpdate={handleUpdate} />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}