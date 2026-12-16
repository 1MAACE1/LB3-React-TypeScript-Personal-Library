import { Link, useParams, useNavigate } from 'react-router'
import type { Book, BookDraft } from '../types/book'
import { BookForm } from '../components/BookForm'

type EditBookPageProps = {
  books: Book[]
  onUpdate: (id: string, draft: BookDraft) => Promise<void>  // было: void
}

export function EditBookPage({ books, onUpdate }: EditBookPageProps) {
  const { id } = useParams()
  const navigate = useNavigate()

  const book = books.find((item) => item.id === id)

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