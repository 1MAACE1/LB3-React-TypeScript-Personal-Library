import { useState } from 'react'
import type { BookFilters } from '../types/filters'
import { emptyBookFilters } from '../types/filters'
import type { Genre } from '../types/genre'

type Props = {
  value: BookFilters
  genres: Genre[]
  pending: boolean
  onApply: (filters: BookFilters) => void
}

export function BookFiltersForm({ value, genres, pending, onApply }: Props) {
  const [draft, setDraft] = useState<BookFilters>(value)

  function submit(event: React.FormEvent) {
    event.preventDefault()
    onApply({ ...draft, query: draft.query.trim() })
  }

  function reset() {
    setDraft(emptyBookFilters)
    onApply(emptyBookFilters)
  }

  return (
    <form onSubmit={submit} className="filters-form">
      <div className="form-group">
        <label htmlFor="filter-query">Поиск (название/автор)</label>
        <input
          id="filter-query"
          value={draft.query}
          onChange={(e) => setDraft({ ...draft, query: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label htmlFor="filter-status">Статус</label>
        <select
          id="filter-status"
          value={draft.status}
          onChange={(e) => {
            const v = e.target.value
            if (v === 'all' || v === 'in_progress' || v === 'done') {
              setDraft({ ...draft, status: v })
            }
          }}
        >
          <option value="all">Все</option>
          <option value="in_progress">В процессе</option>
          <option value="done">Прочитано</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="filter-genre">Жанр</label>
        <select
          id="filter-genre"
          value={draft.genreId}
          onChange={(e) => setDraft({ ...draft, genreId: e.target.value })}
        >
          <option value="all">Все жанры</option>
          {genres.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      </div>

      <div className="form-actions">
        <button type="submit" disabled={pending} className="btn-primary">
          {pending ? 'Загрузка...' : 'Применить'}
        </button>
        <button type="button" onClick={reset} disabled={pending} className="btn-secondary">
          Сбросить
        </button>
      </div>
    </form>
  )
}