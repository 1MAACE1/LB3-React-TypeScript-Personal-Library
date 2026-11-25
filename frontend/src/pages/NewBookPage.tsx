import { Link } from 'react-router'

export function NewBookPage() {
  return (
    <div>
      <h1>Создание книги</h1>
      <p>Форма для добавления новой книги появится здесь на следующем этапе.</p>
      <Link to="/books">← Вернуться к списку книги</Link>
    </div>
  )
}