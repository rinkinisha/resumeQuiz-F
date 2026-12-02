import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function QuizNavigation() {
  const { session } = useAuth()

  return (
    <nav className="quiz-navigation" aria-label="Quiz navigation">
      <Link to="/aptitude">Practice</Link>
      <Link to="/leaderboard">Leaderboard</Link>
      {session.isAdmin && <Link to="/admin">Admin</Link>}
    </nav>
  )
}
