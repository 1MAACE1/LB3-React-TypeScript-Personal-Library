import { Link } from 'react-router'
import { BookCard } from '../components/BookCard.tsx'
import { books } from '../data/books.ts'
export function BooksPage() {
 return (
 <section>
 <h1>Мои книги</h1>
 <Link to="/books/new">Добавить книгу</Link>
 {books.length === 0 ? (
 <p>Не найдено ни одной книги</p>
 ) : (
 <div className="book-list">
 {books.map((book) => (
 <BookCard key={book.id} book={book} />
 ))}
 </div>
 )}
 </section>
 )
}