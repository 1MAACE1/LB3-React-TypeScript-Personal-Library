import { useState } from 'react'
import { useGenres } from '../hooks/useGenres'
import type { SubmitEvent } from 'react'
import type { BookDraft } from '../types/book'

type BookFormProps = {
  initialValues: BookDraft
  onSave: (draft: BookDraft) => Promise<void> | void
  onCancel: () => void
}

export function BookForm(props: BookFormProps) {
  const [draft, setDraft] = useState<BookDraft>(() => ({ ...props.initialValues }))
  
  const [error, setError] = useState('')

  const [pending, setPending] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const { load, retry } = useGenres()
  const tags = load.status === 'success' ? load.data : []
  const selectedTagExists = tags.some((tag) => tag.id === draft.genre)
  const canSave = load.status === 'success' && selectedTagExists && !pending

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!canSave) {
      setError('Дождитесь загрузки справочника и выберите доступный жанр.')
      return
    }
    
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

    setError('')
    setSubmitError('')
    try {
      setPending(true)
      await props.onSave({ ...draft, title })
    } catch (e: unknown) {
      setSubmitError(e instanceof Error ? e.message : 'Не удалось сохранить запись.')
    } finally {
      setPending(false)
}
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
        <select
          id="book-genre"
          value={draft.genre}
          required
          disabled={load.status !== 'success' || tags.length === 0}
          onChange={(e) => setDraft({ ...draft, genre: e.target.value })}
        >
          <option value="">Выберите жанр</option>
          
          {/* Если в черновике сохранен жанр, которого нет в новом справочнике, показываем его отдельно */}
          {draft.genre !== '' && !selectedTagExists && (
            <option value={draft.genre} disabled>
              Текущий код: {draft.genre} – выберите доступный жанр
            </option>
          )}

          {/* Выводим загруженные жанры */}
          {tags.map((tag) => (
            <option key={tag.id} value={tag.id}>
              {tag.name}
            </option>
          ))}
        </select>

        {/* Состояния загрузки (Шаг 8) */}
        {load.status === 'loading' && (
          <p role="status" style={{ color: '#6b7280', fontSize: '0.9rem' }}>Загружаем жанры...</p>
        )}
        
        {load.status === 'error' && (
          <div style={{ marginTop: '8px' }}>
            <p role="alert" style={{ color: 'red', margin: '0 0 8px' }}>{load.message}</p>
            <button type="button" onClick={retry} className="btn-secondary">Повторить</button>
          </div>
        )}

        {load.status === 'success' && tags.length === 0 && (
          <div style={{ marginTop: '8px' }}>
            <p role="status" style={{ color: '#b45309', margin: '0 0 8px' }}>Справочник пуст. Сохранение недоступно.</p>
            <button type="button" onClick={retry} className="btn-secondary">Повторить</button>
          </div>
        )}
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
      {submitError && <p role="alert" style={{ color: 'red' }}>{submitError}</p>}

      <div className="form-actions">
        <button type="submit" disabled={!canSave} className="btn-primary">{pending ? 'Сохранение...' : 'Сохранить'}</button>
        <button type="button" onClick={props.onCancel} className="btn-secondary" disabled={pending}>Отмена</button>
      </div>
    </form>
  )
}