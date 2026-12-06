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
  onCreate: (draft: BookDraft) => string
}

// 3. Сам компонент страницы
export function NewBookPage({ onCreate }: NewBookPageProps) {
  const navigate = useNavigate()

  function handleSave(draft: BookDraft) {
    // Создаем книгу (App.tsx сгенерирует id и вернет его)
    const id = onCreate(draft)
    
    // Переходим на страницу только что созданной книги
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