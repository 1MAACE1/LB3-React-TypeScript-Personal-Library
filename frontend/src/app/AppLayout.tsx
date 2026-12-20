import { NavLink, Outlet } from 'react-router'
import { supabase } from '../lib/supabase'
import type { AuthState } from '../hooks/useAuth'

type AppLayoutProps = { auth: AuthState }

export function AppLayout({ auth }: AppLayoutProps) {
  async function handleSignOut() {
    await supabase.auth.signOut({ scope: 'local' })
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>Моя библиотека</h1>
        <nav>
          <NavLink to="/summary">Сводка</NavLink>
          <NavLink to="/books" end>Книги</NavLink>
          <NavLink to="/books/new">Создать</NavLink>
        </nav>
        <div>
          {auth.status === 'authenticated' && (
            <>
              <span>{auth.session.user.email}</span>
              <button onClick={handleSignOut}>Выйти</button>
            </>
          )}
        </div>
      </header>
      <main><Outlet /></main>
    </div>
  )
}