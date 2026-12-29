import { useState } from 'react'
import { Link } from 'react-router'
import { getBookSummary } from '../services/summary'
import type { BookSummary } from '../services/summary'
import { ApiError } from '../services/api'

type SummaryPageProps = { accessToken: string }

export function SummaryPage({ accessToken }: SummaryPageProps) {
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<BookSummary | null>(null)
  const [error, setError] = useState('')

  async function handleCalculate() {
    setPending(true)
    setError('')
    try {
      const today = new Date().toISOString().slice(0, 10)
      const from = '2000-01-01'
      const to = '2099-12-31'
      const summary = await getBookSummary(accessToken, from, to)
      setResult(summary)
    } catch (e: unknown) {
      if (e instanceof ApiError && e.status === 401) {
        setError('Сессия истекла. Войдите снова.')
      } else {
        setError(e instanceof Error ? e.message : 'Не удалось рассчитать сводку')
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <section>
      <h1>Сводка по библиотеке</h1>
      <Link to="/books">К списку книг</Link>
      <div style={{ margin: '20px 0' }}>
        <button type="button" className="btn-primary" onClick={handleCalculate} disabled={pending}>
          {pending ? 'Расчёт...' : 'Рассчитать'}
        </button>
      </div>
      {error && <p role="alert" style={{ color: 'red' }}>{error}</p>}
      {!pending && !error && result === null && <p>Нажмите «Рассчитать», чтобы получить сводку.</p>}
      {result && (
        <ul>
          <li>Всего книг: {result.total}</li>
          <li>В процессе: {result.reading}</li>
          <li>Прочитано: {result.completed}</li>
          <li>Просрочено: {result.overdue}</li>
        </ul>
      )}
    </section>
  )
}