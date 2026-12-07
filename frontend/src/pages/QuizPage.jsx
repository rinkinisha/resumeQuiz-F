import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import FormattedText from '../components/FormattedText'
import { useAuth } from '../hooks/useAuth'
import QuizNavigation from '../components/QuizNavigation'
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
  const [groqApiKey, setGroqApiKey] = useState(
    () => localStorage.getItem('groqApiKey') || '',
  )
  const [savedGroqApiKey, setSavedGroqApiKey] = useState(
    () => localStorage.getItem('groqApiKey') || '',
  )
  const [apiKeyStatus, setApiKeyStatus] = useState('')
  const [questions, setQuestions] = useState([])
  const [answers, setAnswers] = useState({})
  const [score, setScore] = useState(null)
  const [streak, setStreak] = useState({ currentStreak: 0 })
  const [streakError, setStreakError] = useState('')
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
          })
        }
      })
      .catch((requestError) => {
        if (requestError.status !== 401) {
          console.error('Failed to load streak:', requestError)
          if (active) setStreakError('Unable to load your streak. Please try again later.')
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

  function saveGroqApiKey() {
    const apiKey = groqApiKey.trim()
    if (!apiKey) {
      setApiKeyStatus('Enter a Groq API key before saving.')
      return
    }

    try {
      localStorage.setItem('groqApiKey', apiKey)
      setGroqApiKey(apiKey)
      setSavedGroqApiKey(apiKey)
      setApiKeyStatus('API key saved in this browser.')
    } catch (storageError) {
      console.error('Failed to save Groq API key:', storageError)
      setApiKeyStatus('Could not save the API key in this browser.')
    }
  }

  function removeGroqApiKey() {
    try {
      localStorage.removeItem('groqApiKey')
      setGroqApiKey('')
      setSavedGroqApiKey('')
      setApiKeyStatus('Saved API key removed. The app key will be used if available.')
    } catch (storageError) {
      console.error('Failed to remove Groq API key:', storageError)
      setApiKeyStatus('Could not remove the saved API key.')
    }
  }

  async function handleGenerate() {
    if (!topics.length) {
      window.alert('Please select at least one topic.')
      return
    }
    if (groqApiKey.trim() !== savedGroqApiKey) {
      setError('Save your Groq API key changes before generating the quiz.')
      return
    }

    setError('')
    setScore(null)
    setAnswers({})
    setQuestions([])
    setSaveStatus('')
    setIsGenerating(true)

    try {
      const result = await generateQuiz({
        topics,
        difficulty,
        perTopic: Number(perTopic),
        apiKey: savedGroqApiKey,
      })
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
    setStreakError('')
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
      })
    } else {
      console.error('Streak update failed:', streakResult.reason)
      setStreakError('Unable to update your streak. Please try again later.')
    }
  }

  return (
    <main className="quiz-page">
      <section className="quiz-container">
        <QuizNavigation />
        {session.userId && session.token && (
          <div className="streak-box" aria-live="polite">
            🔥 Streak: {streak.currentStreak}
          </div>
        )}
        {streakError && (
          <div className="quiz-error" role="alert">
            {streakError}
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

          <label className="control-heading" htmlFor="groq-api-key">
            Your Groq API key (optional):
          </label>
          <input
            id="groq-api-key"
            type="password"
            autoComplete="off"
            value={groqApiKey}
            onChange={(event) => {
              setGroqApiKey(event.target.value)
              setApiKeyStatus('')
            }}
            placeholder="Uses the app's key if left blank"
          />
          <p className="api-key-note">
            Save your key to use it for questions and explanations. It stays in this browser and is sent only when generating a quiz.
          </p>
          <div className="api-key-actions">
            <button
              type="button"
              onClick={saveGroqApiKey}
              disabled={!groqApiKey.trim() || groqApiKey.trim() === savedGroqApiKey}
            >
              Save API Key
            </button>
            <button
              type="button"
              onClick={removeGroqApiKey}
              disabled={!savedGroqApiKey}
            >
              Remove Saved Key
            </button>
          </div>
          {apiKeyStatus && <p className="api-key-status" role="status">{apiKeyStatus}</p>}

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
                              disabled={score !== null}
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

            <button type="button" onClick={handleSubmit} disabled={score !== null}>
              {score === null ? 'Submit Answers' : 'Answers Submitted'}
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
