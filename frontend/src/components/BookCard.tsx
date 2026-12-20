import { Link } from 'react-router'
import type { Book } from '../types/book'

type BookCardProps = { book: Book }
export function BookCard({ book }: BookCardProps) {
 return (
 <article className="book-card">
 <h2>
 <Link to={`/books/${book.id}`}>{book.title}</Link>
 </h2>
 <p>{book.genreName ?? book.genre}</p>
 <p>Срок: {book.dueDate}</p>
 </article>
 )
}