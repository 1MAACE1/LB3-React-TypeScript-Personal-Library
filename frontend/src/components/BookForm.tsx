import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type { BookDraft } from '../types/book'

type BookFormProps = {
  initialValues: BookDraft
  onSave: (draft: BookDraft) => void
  onCancel: () => void
}

export function BookForm(props: BookFormProps) {
  // Черновик формы
  const [draft, setDraft] = useState<BookDraft>(() => ({ ...props.initialValues }))
  
  // Состояние для ошибки
  const [error, setError] = useState('')

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    
    // 1. Базовая проверка названия
    const title = draft.title.trim()
    if (title.length < 3 || title.length > 100) {
      setError('Название должно содержать от 3 до 100 символов.')
      return
    }

    // 2. Проверка автора
    if (!draft.author.trim()) {
      setError('Укажите автора книги.')
      return
    }

    // 3. Проверка даты
    if (!draft.dueDate) {
      setError('Укажите срок (дату).')
      return
    }

    // 4. ПРЕДМЕТНАЯ ПРОВЕРКА (Шаг 6): 
    // Количество прочитанных страниц не может быть больше общего количества
    if (draft.progress > draft.totalPages) {
      setError('Прочитано страниц не может быть больше, чем всего страниц.')
      return
    }

    // Если всё ок — сохраняем
    setError('')
    props.onSave({ ...draft, title })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="book-form">
      <div className="form-group">
        <label htmlFor="book-title">Название</label>
        <input
          id="book-title"
          value={draft.title}
          required
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label htmlFor="book-author">Автор</label>
        <input
          id="book-author"
          value={draft.author}
          required
          onChange={(e) => setDraft({ ...draft, author: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label htmlFor="book-genre">Жанр</label>
        <input
          id="book-genre"
          value={draft.genre}
          onChange={(e) => setDraft({ ...draft, genre: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label htmlFor="book-date">Срок (дата)</label>
        <input
          id="book-date"
          type="date"
          value={draft.dueDate}
          required
          onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
        />
      </div>

      {/* Статус: у вас их два, поэтому две опции */}
      <div className="form-group">
        <label htmlFor="book-status">Статус</label>
        <select
          id="book-status"
          value={draft.status}
          onChange={(e) => {
            const status = e.target.value
            if (status === 'in_progress' || status === 'done') {
              setDraft({ ...draft, status })
            }
          }}
        >
          <option value="in_progress">В процессе</option>
          <option value="done">Прочитано</option>
        </select>
      </div>

      {/* Поля для страниц (числа) */}
      <div className="form-group">
        <label htmlFor="book-total">Всего страниц</label>
        <input
          id="book-total"
          type="number"
          min="1"
          value={draft.totalPages || ''}
          required
          onChange={(e) => {
            const val = e.target.value
            setDraft({ ...draft, totalPages: val ? Number(val) : 0 })
          }}
        />
      </div>

      <div className="form-group">
        <label htmlFor="book-progress">Прочитано страниц</label>
        <input
          id="book-progress"
          type="number"
          min="0"
          value={draft.progress || ''}
          onChange={(e) => {
            const val = e.target.value
            setDraft({ ...draft, progress: val ? Number(val) : 0 })
          }}
        />
      </div>

      {error && <p role="alert" style={{ color: 'red' }}>{error}</p>}

      <div className="form-actions">
        <button type="submit" className="btn-primary">Сохранить</button>
        <button type="button" onClick={props.onCancel} className="btn-secondary">Отмена</button>
      </div>
    </form>
  )
}