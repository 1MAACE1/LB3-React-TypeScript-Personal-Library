export type SummaryBook = {
  status: 'in_progress' | 'done'
  dueDate: string | null
}

export type BookSummary = {
  total: number
  reading: number
  completed: number
  overdue: number
}

export function calculateBookSummary(
  items: SummaryBook[],
  today: string,
): BookSummary {
  return {
    total: items.length,
    reading: items.filter((item) => item.status === 'in_progress').length,
    completed: items.filter((item) => item.status === 'done').length,
    overdue: items.filter(
      (item) =>
        item.status !== 'done' &&
        item.dueDate !== null &&
        item.dueDate < today,
    ).length,
  }
}

export class HttpError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message)
  }
}

function isSummaryBook(value: unknown): value is SummaryBook {
  if (typeof value !== 'object' || value === null) return false
  const v = value as { status?: unknown; dueDate?: unknown }
  if (v.status !== 'in_progress' && v.status !== 'done') return false
  if (v.dueDate === null) return true
  if (typeof v.dueDate !== 'string') return false
  // проверка формата YYYY-MM-DD
  return /^\d{4}-\d{2}-\d{2}$/.test(v.dueDate)
}

export function parseSummaryBody(value: unknown): SummaryBook[] {
  if (!value || typeof value !== 'object') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект')
  }
  const items = (value as { items?: unknown }).items
  if (!Array.isArray(items) || items.length > 500) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'items должен быть массивом до 500 элементов')
  }
  if (!items.every(isSummaryBook)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Проверьте поля элементов')
  }
  return items
}