import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import FormattedText from '../components/FormattedText'
import { useAuth } from '../hooks/useAuth'
import { generateQuiz, getStreak, saveQuizAttempt, updateStreak } from '../lib/api'
import { calculateScore } from '../lib/quiz'

const TOPICS = [
  'Percentages',
  'Time & Work',
  'Profit & Loss',
  'Ratio & Proportion',
  'Number System',
  'Probability',
  'Number Series',
  'LCM & HCF',
  'Simple Interest',
  'Letter & Symbol Series',
  'Algebra',
  'Age Problems',
]

const DEFAULT_TOPICS = [
  'Percentages',
  'Time & Work',
  'Profit & Loss',
  'Number Series',
  'LCM & HCF',
  'Simple Interest',
]

export default function QuizPage() {
  const { session } = useAuth()
  const [topics, setTopics] = useState(DEFAULT_TOPICS)
  const [difficulty, setDifficulty] = useState('medium')
  const [perTopic, setPerTopic] = useState('4')
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [score, setScore] = useState(null)
  const [streak, setStreak] = useState({ currentStreak: 0, bestStreak: 0 })
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState('')
  const [saveStatus, setSaveStatus] = useState('')

  useEffect(() => {
    if (!session.userId || !session.token) return
    let active = true
    getStreak(session.userId, session.token)
      .then((result) => {
        if (active) {
          setStreak({
            currentStreak: result.currentStreak,
            bestStreak: result.bestStreak,
          })
        }
      })
      .catch((requestError) => {
        if (requestError.status !== 401) {
          console.error('Failed to load streak:', requestError)
        }
      })
    return () => {
      active = false
    }
  }, [session.userId, session.token])

  function toggleTopic(topic) {
    setTopics((selected) =>
      selected.includes(topic)
        ? selected.filter((item) => item !== topic)
        : [...selected, topic],
    )
  }

  async function handleGenerate() {
    if (!topics.length) {
      window.alert('Please select at least one topic.')
      return
    }

    setError('')
    setScore(null)
    setAnswers({})
    setQuestions([])
    setSaveStatus('')
    setIsGenerating(true)

    try {
      const result = await generateQuiz({ topics, difficulty, perTopic: Number(perTopic) })
      if (!Array.isArray(result.questions)) {
        throw new Error('The server returned an invalid question list.')
      }
      setQuestions(result.questions)
    } catch (requestError) {
      setError(`Error generating questions: ${requestError.message}`)
    } finally {
      setIsGenerating(false)
    }
  }

  async function handleSubmit() {
    setScore(calculateScore(questions, answers))

    if (!session.userId || !session.token) return

    setSaveStatus('Saving result…')
    const selectedAnswers = questions.map((_, index) => answers[index] ?? null)
    const [attemptResult, streakResult] = await Promise.allSettled([
      saveQuizAttempt(
        { topics, difficulty, perTopic: Number(perTopic), questions, answers: selectedAnswers },
        session.token,
      ),
      updateStreak(session.userId, session.token),
    ])

    if (attemptResult.status === 'fulfilled') {
      setSaveStatus('Result saved to your account.')
    } else {
      console.error('Quiz result save failed:', attemptResult.reason)
      setSaveStatus(`Result could not be saved: ${attemptResult.reason.message}`)
    }

    if (streakResult.status === 'fulfilled') {
      setStreak({
        currentStreak: streakResult.value.currentStreak,
        bestStreak: streakResult.value.bestStreak,
      })
    } else {
      console.error('Streak update failed:', streakResult.reason)
    }
  }

  return (
    <main className="quiz-page">
      <section className="quiz-container">
        {session.userId && session.token && (
          <div className="streak-box" aria-live="polite">
            🔥 Streak: {streak.currentStreak} | 🏆 Best: {streak.bestStreak}
          </div>
        )}
        {session.userId && !session.token && (
          <div className="streak-box legacy-session-notice">
            Sign in again to sync your streak. <Link to="/">Login</Link>
          </div>
        )}
        <h1>Aptitude Daily</h1>

        <div className="controls">
          <label className="control-heading">Topics (choose multiple):</label>
          <div className="topics-grid">
            {TOPICS.map((topic) => (
              <label className="topic-option" key={topic}>
                <input
                  type="checkbox"
                  value={topic}
                  checked={topics.includes(topic)}
                  onChange={() => toggleTopic(topic)}
                />
                <span>{topic}</span>
              </label>
            ))}
          </div>

          <label className="control-heading" htmlFor="difficulty">
            Difficulty:
          </label>
          <select
            id="difficulty"
            value={difficulty}
            onChange={(event) => setDifficulty(event.target.value)}
          >
            <option value="basic">Basic</option>
            <option value="medium">Medium</option>
            <option value="advanced">Advanced</option>
          </select>

          <label className="control-heading" htmlFor="per-topic">
            Questions per topic:
          </label>
          <select
            id="per-topic"
            value={perTopic}
            onChange={(event) => setPerTopic(event.target.value)}
          >
            <option value="2">2</option>
            <option value="4">4</option>
            <option value="6">6</option>
          </select>

          <button type="button" onClick={handleGenerate} disabled={isGenerating}>
            Generate Quiz
          </button>
        </div>

        {isGenerating && (
          <div className="quiz-loader" role="status">
            Generating questions…
          </div>
        )}
        {error && <div className="quiz-error" role="alert">{error}</div>}

        {questions.length > 0 && (
          <section className="quiz-area" aria-label="Generated quiz">
            <div className="questions-container">
              {questions.map((question, index) => (
                <article className="question-card" key={`${question.topic}-${index}`}>
                  <div className="question-header">
                    <span className="q-number">{index + 1}.</span>
                    <span className="q-topic">[{question.topic}]</span>
                    <span className="q-text">
                      <FormattedText>{question.question}</FormattedText>
                    </span>
                  </div>
                  <div className="options-box">
                    {(Array.isArray(question.options) ? question.options : []).map(
                      (option, optionIndex) => {
                        const isCorrect =
                          score !== null && option.trim() === question.answer?.trim()
                        const isIncorrectSelected =
                          score !== null &&
                          answers[index] === option &&
                          option.trim() !== question.answer?.trim()
                        const className = [
                          'option-item',
                          isCorrect && 'is-correct',
                          isIncorrectSelected && 'is-incorrect',
                        ]
                          .filter(Boolean)
                          .join(' ')

                        return (
                          <label className={className} key={`${option}-${optionIndex}`}>
                            <input
                              type="radio"
                              name={`question-${index}`}
                              value={option}
                              checked={answers[index] === option}
                              onChange={() =>
                                setAnswers((current) => ({ ...current, [index]: option }))
                              }
                            />
                            <span><FormattedText>{option}</FormattedText></span>
                          </label>
                        )
                      },
                    )}
                  </div>
                  {score !== null && (
                    <div className="explain">
                      <strong>Explanation:</strong>
                      <br />
                      <FormattedText>
                        {question.explain || 'No explanation available'}
                      </FormattedText>
                    </div>
                  )}
                </article>
              ))}
            </div>

            <button type="button" onClick={handleSubmit}>
              Submit Answers
            </button>
            {score !== null && (
              <>
                <div className="quiz-result" role="status">
                  Your score: {score} / {questions.length}
                </div>
                {saveStatus && <div className="save-status" role="status">{saveStatus}</div>}
              </>
            )}
          </section>
        )}
      </section>
    </main>
  )
}
