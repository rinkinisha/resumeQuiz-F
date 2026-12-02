import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'
import { getCurrentSession } from '../lib/api'

function readStoredSession() {
  return {
    userId: localStorage.getItem('userId'),
    name: localStorage.getItem('name'),
    email: localStorage.getItem('email'),
    token: localStorage.getItem('authToken'),
    isAdmin: localStorage.getItem('isAdmin') === 'true',
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)

  useEffect(() => {
    if (!session.token) return
    let active = true

    getCurrentSession(session.token)
      .then((currentSession) => {
        if (!active) return
        localStorage.setItem('userId', currentSession.userId)
        localStorage.setItem('name', currentSession.name)
        localStorage.setItem('email', currentSession.email)
        localStorage.setItem('isAdmin', String(currentSession.isAdmin))
        setSession((current) => ({ ...current, ...currentSession }))
      })
      .catch((error) => {
        if (error.status !== 401) {
          console.error('Failed to refresh the current session:', error)
        }
      })

    return () => {
      active = false
    }
  }, [session.token])

  const saveSession = useCallback((user) => {
    const nextSession = {
      userId: String(user.userId),
      name: user.name || '',
      email: user.email || '',
      token: user.token,
      isAdmin: user.isAdmin === true,
    }

    localStorage.setItem('userId', nextSession.userId)
    localStorage.setItem('name', nextSession.name)
    localStorage.setItem('email', nextSession.email)
    localStorage.setItem('authToken', nextSession.token)
    localStorage.setItem('isAdmin', String(nextSession.isAdmin))
    setSession(nextSession)
  }, [])

  const value = useMemo(() => ({ session, saveSession }), [session, saveSession])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
