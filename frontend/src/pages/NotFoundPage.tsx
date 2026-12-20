import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <div>
      <h1>Страница не найдена</h1>
      <p>К сожалению, запрашиваемая вами страница не существует или была перемещена.</p>
      <Link to="/books">← Вернуться к списку задач</Link>
    </div>
  )
}