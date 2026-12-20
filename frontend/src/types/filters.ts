import type { Book } from './book'

export type BookFilters = {
  query: string
  status: 'all' | Book['status']
  genreId: 'all' | string
}

export const emptyBookFilters: BookFilters = {
  query: '',
  status: 'all',
  genreId: 'all',
}