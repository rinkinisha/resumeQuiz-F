import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import QuizNavigation from '../components/QuizNavigation'
import { useAuth } from '../hooks/useAuth'
import { getLeaderboard } from '../lib/api'

export default function LeaderboardPage() {
  const { session } = useAuth()
  const [entries, setEntries] = useState([])
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!session.token) return
    let active = true

    getLeaderboard(session.token)
      .then((result) => {
        if (active) setEntries(result.leaderboard)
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
        <h1>Leaderboard</h1>
        <p className="page-description">
          All-time ranking by correct answers from submitted quizzes.
        </p>
        {isLoading && <div role="status">Loading leaderboard…</div>}
        {error && <div className="quiz-error" role="alert">{error}</div>}
        {!isLoading && !error && entries.length === 0 && (
          <p>No submitted quizzes yet. Complete a quiz to appear here.</p>
        )}
        {!isLoading && !error && entries.length > 0 && (
          <div className="table-scroll">
            <table className="quiz-table">
              <thead>
                <tr>
                  <th scope="col">Rank</th>
                  <th scope="col">Student</th>
                  <th scope="col">Correct</th>
                  <th scope="col">Questions</th>
                  <th scope="col">Accuracy</th>
                  <th scope="col">Quizzes</th>
                </tr>
              </thead>
              <tbody>
                {entries.map((entry) => (
                  <tr key={`${entry.rank}-${entry.name}`}>
                    <td>{entry.rank}</td>
                    <td>{entry.name}</td>
                    <td>{entry.totalCorrect}</td>
                    <td>{entry.totalQuestions}</td>
                    <td>{entry.accuracy}%</td>
                    <td>{entry.quizAttempts}</td>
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
