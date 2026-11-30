import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { login, signup } from '../lib/api'

export default function AuthPage() {
  const navigate = useNavigate()
  const { saveSession } = useAuth()
  const [isLogin, setIsLogin] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()

    if (!email || !password) {
      window.alert('Email & password required')
      return
    }

    setIsSubmitting(true)
    try {
      const user = isLogin
        ? await login({ email, password })
        : await signup({ name, email, password })

      if (!user.token) {
        throw new Error('The server did not return an authentication token.')
      }
      saveSession({ ...user, name: user.name || name, email: user.email || email })
      navigate('/aptitude')
    } catch (error) {
      window.alert(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <section className="auth-hero">
          <h1>
            Welcome to <span>AptiStreak</span>
          </h1>
          <p>
            Practice aptitude daily, build your streak,
            <br />
            and crack campus placements with confidence 🚀
          </p>
        </section>

        <section className="auth-box" aria-labelledby="auth-title">
          <h2 id="auth-title">{isLogin ? 'Login' : 'Signup'}</h2>
          <form onSubmit={handleSubmit} noValidate>
            <div className="name-field" hidden={isLogin}>
              <input
                type="text"
                autoComplete="name"
                aria-label="Full Name"
                placeholder="Full Name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <input
              type="email"
              autoComplete="email"
              aria-label="Email Address"
              placeholder="Email Address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <input
              type="password"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
              aria-label="Password"
              placeholder="Password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            <button type="submit" disabled={isSubmitting}>
              {isLogin ? 'Login' : 'Signup'}
            </button>
          </form>

          <button
            type="button"
            className="auth-toggle"
            onClick={() => setIsLogin((value) => !value)}
          >
            Already have an account? Login
          </button>
        </section>
      </div>
    </main>
  )
}
