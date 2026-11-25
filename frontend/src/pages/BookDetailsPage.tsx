import { Link, useParams } from 'react-router'
import { books } from '../data/books'
export function BookDetailsPage() {
 const { id } = useParams()
 const book = books.find((item) => item.id === id)
 if (!book) {
 return (
 <section>
 <h1>Книга не найдена</h1>
 <Link to="/books">К списку книг</Link>
 </section>
 )
 }
 return (
 <section>
 <h1>{book.title}</h1>
 <p>{book.genre}</p>
 <p>Срок: {book.dueDate}</p>
 <Link to="/books">К списку книг</Link>
 </section>
 )
}