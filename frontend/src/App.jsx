import { lazy, Suspense } from 'react'
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'

const AuthPage = lazy(() => import('./pages/AuthPage'))
const QuizPage = lazy(() => import('./pages/QuizPage'))

function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Suspense fallback={<div className="route-loading">Loading…</div>}>
          <Routes>
            <Route path="/" element={<AuthPage />} />
            <Route path="/aptitude" element={<QuizPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </HashRouter>
    </AuthProvider>
  )
}

export default App
