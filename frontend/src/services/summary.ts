import { apiFetch } from './api'

export type BookSummary = {
  total: number
  reading: number
  completed: number
  overdue: number
}

export async function getBookSummary(
  accessToken: string,
  from: string,
  to: string,
): Promise<BookSummary> {
  const params = new URLSearchParams({ from, to })
  return apiFetch<BookSummary>(`/api/summary?${params.toString()}`, accessToken)
}