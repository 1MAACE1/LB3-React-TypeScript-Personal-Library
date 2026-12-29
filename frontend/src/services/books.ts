import { supabase } from '../lib/supabase'
import type { Book, BookDraft } from '../types/book'
import type { BookFilters } from '../types/filters'
import { apiFetch } from './api'

type BookRow = {
  id: string
  owner_id: string
  genre_id: string
  title: string
  author: string
  progress: number
  total_pages: number
  due_date: string
  status: Book['status']
  created_at: string
  genres: { id: string; name: string }[] | null
}

const bookColumns = `
  id, owner_id, genre_id, title, author,
  progress, total_pages, due_date, status, created_at,
  genres(id, name)
`

function fromRow(row: BookRow): Book {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    progress: row.progress,
    totalPages: row.total_pages,
    dueDate: row.due_date,
    genre: row.genre_id,
    genreName: row.genres?.[0]?.name ?? row.genre_id,
    status: row.status,
  }
}

function toWrite(draft: BookDraft) {
  return {
    genre_id: draft.genre,
    title: draft.title.trim(),
    author: draft.author.trim(),
    progress: draft.progress,
    total_pages: draft.totalPages,
    due_date: draft.dueDate,
    status: draft.status,
  }
}

export async function getBooks(filters: BookFilters): Promise<Book[]> {
  let request = supabase
    .from('books')
    .select(bookColumns)
    .order('created_at', { ascending: false })

  const query = filters.query.trim()
  if (query) {
    request = request.or(`title.ilike.%${query}%,author.ilike.%${query}%`)
  }
  if (filters.status !== 'all') {
    request = request.eq('status', filters.status)
  }
  if (filters.genreId !== 'all') {
    request = request.eq('genre_id', filters.genreId)
  }

  const { data, error } = await request
  if (error) throw new Error(`Не удалось загрузить книги: ${error.message}`)
  return (data as BookRow[]).map(fromRow)
}

export async function createBook(draft: BookDraft): Promise<Book> {
  const { data, error } = await supabase
    .from('books')
    .insert(toWrite(draft))
    .select(bookColumns)
    .single()
  if (error) throw new Error(error.message)
  return fromRow(data as BookRow)
}

export async function updateBook(id: string, draft: BookDraft): Promise<void> {
  const { error } = await supabase
    .from('books')
    .update(toWrite(draft))
    .eq('id', id)
  if (error) throw new Error(error.message)
}

export async function deleteBook(id: string): Promise<void> {
  const { error } = await supabase.from('books').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function getBookById(id: string): Promise<Book | null> {
  const { data, error } = await supabase
    .from('books')
    .select(bookColumns)
    .eq('id', id)
    .maybeSingle()
  if (error) throw new Error(`Не удалось загрузить книгу: ${error.message}`)
  return data ? fromRow(data as BookRow) : null
}

export async function createBookViaApi(
  draft: BookDraft,
  accessToken: string,
): Promise<Book> {
  const row = await apiFetch<BookRow>('/api/books', accessToken, {
    method: 'POST',
    body: JSON.stringify({
      genreId: draft.genre,
      title: draft.title,
      author: draft.author,
      progress: draft.progress,
      totalPages: draft.totalPages,
      dueDate: draft.dueDate,
      status: draft.status,
    }),
  })
  return fromRow(row)
}