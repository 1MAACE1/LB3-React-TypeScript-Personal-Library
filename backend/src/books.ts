import type { SupabaseClient } from '@supabase/supabase-js'
import { HttpError } from './summary.js'

export type CreateBookInput = {
  genreId: string
  title: string
  author: string
  progress: number
  totalPages: number
  dueDate: string
  status: 'in_progress' | 'done'
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function parseCreateBook(value: unknown): CreateBookInput {
  if (!value || typeof value !== 'object') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект')
  }
  const v = value as Record<string, unknown>

  if (typeof v.genreId !== 'string' || !v.genreId.trim()) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Укажите genreId')
  }
  const title = typeof v.title === 'string' ? v.title.trim() : ''
  if (title.length < 3 || title.length > 100) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Название должно содержать от 3 до 100 символов')
  }
  const author = typeof v.author === 'string' ? v.author.trim() : ''
  if (!author) throw new HttpError(400, 'VALIDATION_ERROR', 'Укажите автора')

  if (typeof v.progress !== 'number' || typeof v.totalPages !== 'number') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'progress и totalPages должны быть числами')
  }
  if (v.totalPages < 1 || v.progress < 0 || v.progress > v.totalPages) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Некорректные значения страниц')
  }
  if (typeof v.dueDate !== 'string' || !ISO_DATE.test(v.dueDate)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'dueDate должен быть в формате YYYY-MM-DD')
  }
  if (v.status !== 'in_progress' && v.status !== 'done') {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Некорректный статус')
  }

  return {
    genreId: v.genreId.trim(),
    title,
    author,
    progress: v.progress,
    totalPages: v.totalPages,
    dueDate: v.dueDate,
    status: v.status,
  }
}

export const bookColumns =
  'id, owner_id, genre_id, title, author, progress, total_pages, due_date, status, created_at'

export async function insertBook(
  supabase: SupabaseClient,
  userId: string,
  input: CreateBookInput,
) {
  const { data, error } = await supabase
    .from('books')
    .insert({
      owner_id: userId,
      genre_id: input.genreId,
      title: input.title,
      author: input.author,
      progress: input.progress,
      total_pages: input.totalPages,
      due_date: input.dueDate,
      status: input.status,
    })
    .select(bookColumns)
    .single()

  if (error) throw error
  return data
}