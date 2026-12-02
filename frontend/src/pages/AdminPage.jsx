import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import QuizNavigation from '../components/QuizNavigation'
import { useAuth } from '../hooks/useAuth'
import { getAdminUsers } from '../lib/api'

export default function AdminPage() {
  const { session } = useAuth()
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!session.token) return
    let active = true

    getAdminUsers(session.token)
      .then((result) => {
        if (active) setUsers(result.users)
      })
      .catch((requestError) => {
        if (active) setError(requestError.message)
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [session.token])

  if (!session.token) return <Navigate to="/" replace />

  return (
    <main className="quiz-page">
      <section className="quiz-container">
        <QuizNavigation />
        <h1>Admin: Student Quiz Results</h1>
        <p className="page-description">
          All registered students and their totals from submitted quizzes.
        </p>
        {isLoading && <div role="status">Loading student results…</div>}
        {error && <div className="quiz-error" role="alert">{error}</div>}
        {!isLoading && !error && users.length === 0 && <p>No student accounts found.</p>}
        {!isLoading && !error && users.length > 0 && (
          <div className="table-scroll">
            <table className="quiz-table">
              <thead>
                <tr>
                  <th scope="col">Student</th>
                  <th scope="col">Email</th>
                  <th scope="col">Quizzes</th>
                  <th scope="col">Questions</th>
                  <th scope="col">Correct</th>
                  <th scope="col">Wrong</th>
                  <th scope="col">Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.userId}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.quizAttempts}</td>
                    <td>{user.totalQuestions}</td>
                    <td>{user.totalCorrect}</td>
                    <td>{user.totalWrong}</td>
                    <td>{user.accuracy}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  )
}
