export type BookStatus = 'in_progress' | 'done'

export type Book = {
  id: string
  title: string
  author: string
  progress: number
  totalPages: number
  dueDate: string
  genre: string
  genreName?: string
  status: BookStatus
}

export type BookDraft = Omit<Book, 'id'>
