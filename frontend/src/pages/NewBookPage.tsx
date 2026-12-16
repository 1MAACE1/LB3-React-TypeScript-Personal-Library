import { useNavigate } from 'react-router'
import type { BookDraft } from '../types/book'
import { BookForm } from '../components/BookForm'

// 1. Начальные значения для пустой формы (выносим в константу)
const emptyBook: BookDraft = {
  title: '',
  author: '',
  genre: '',
  dueDate: '',
  status: 'in_progress', // ваше значение из типа BookStatus
  progress: 0,
  totalPages: 0,
}

// 2. Тип пропсов (вы должны были добавить его на Шаге 4)
type NewBookPageProps = {
  onCreate: (draft: BookDraft) => Promise<string>  // было: string
}
// 3. Сам компонент страницы
export function NewBookPage({ onCreate }: NewBookPageProps) {
  const navigate = useNavigate()

  async function handleSave(draft: BookDraft) {
  const id = await onCreate(draft)
  navigate(`/books/${id}`)
}

  return (
    <section>
      <h1>Создание книги</h1>
      <BookForm 
        initialValues={emptyBook} 
        onSave={handleSave}
        onCancel={() => navigate('/books')} 
      />
    </section>
  )
}