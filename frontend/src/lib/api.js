const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.DEV
    ? '/api'
    : 'https://aptitudeb.vercel.app/api')

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function request(path, { token, ...options } = {}) {
  const headers = new Headers(options.headers)
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers })
  } catch {
    throw new ApiError('Unable to reach the server. Please try again.', 0)
  }

  const contentType = response.headers.get('content-type') || ''
  const data = contentType.includes('application/json')
    ? await response.json()
    : { error: await response.text() }

  if (!response.ok) {
    throw new ApiError(data.error || `Request failed (${response.status})`, response.status)
  }

  return data
}

export function signup({ name, email, password }) {
  return request('/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
}

export function login({ email, password }) {
  return request('/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
}

export function getCurrentSession(token) {
  return request('/session', { token })
}

export function getLeaderboard(token) {
  return request('/leaderboard', { token })
}

export function getAdminUsers(token) {
  return request('/admin/users', { token })
}

export function generateQuiz({ topics, difficulty, perTopic, apiKey }) {
  return request('/generate', {
    method: 'POST',
    headers: apiKey ? { 'X-Groq-API-Key': apiKey } : undefined,
    body: JSON.stringify({ topics, difficulty, perTopic }),
  })
}

export function saveQuizAttempt({ topics, difficulty, perTopic, questions, answers }, token) {
  return request('/quiz-attempts', {
    method: 'POST',
    token,
    body: JSON.stringify({ topics, difficulty, perTopic, questions, answers }),
  })
}

export function updateStreak(userId, token) {
  return request('/update-streak', {
    method: 'POST',
    token,
    body: JSON.stringify({ userId }),
  })
}

export function getStreak(userId, token) {
  return request(`/get-streak?userId=${encodeURIComponent(userId)}`, { token })
}
