import { useCallback, useMemo, useState } from 'react'
import { AuthContext } from './auth-context'

function readStoredSession() {
  return {
    userId: localStorage.getItem('userId'),
    name: localStorage.getItem('name'),
    email: localStorage.getItem('email'),
    token: localStorage.getItem('authToken'),
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)

  const saveSession = useCallback((user) => {
    const nextSession = {
      userId: String(user.userId),
      name: user.name || '',
      email: user.email || '',
      token: user.token,
    }

    localStorage.setItem('userId', nextSession.userId)
    localStorage.setItem('name', nextSession.name)
    localStorage.setItem('email', nextSession.email)
    localStorage.setItem('authToken', nextSession.token)
    setSession(nextSession)
  }, [])

  const value = useMemo(() => ({ session, saveSession }), [session, saveSession])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
