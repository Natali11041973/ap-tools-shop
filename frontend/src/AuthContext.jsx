import { createContext, useState, useContext, useEffect } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [token, setToken] = useState(localStorage.getItem('auth_token'))

  useEffect(() => {
    if (token) {
      fetchUser()
    } else {
      setLoading(false)
    }
  }, [token])

  const fetchUser = async () => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/auth/profile/', {
        headers: {
          'Authorization': `Token ${token}`
        }
      })
      if (response.ok) {
        const userData = await response.json()
        setUser(userData)
      } else {
        logout()
      }
    } catch (error) {
      console.error('Ошибка:', error)
    } finally {
      setLoading(false)
    }
  }

  const register = async (username, email, password, phone) => {
    console.log('📤 Отправляем регистрацию:', { username, email, password, phone })

    const response = await fetch('http://127.0.0.1:8000/api/auth/register/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, re_password: password, phone })
    })

    const data = await response.json()
    console.log('📥 Ответ регистрации:', data)

    if (response.ok) {
      return await login(username, password)
    }
    return false
  }

  const login = async (username, password) => {
    console.log('📤 Отправляем логин:', { username, password })

    const response = await fetch('http://127.0.0.1:8000/api/auth/login/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })

    const data = await response.json()
    console.log('📥 Ответ логина:', data)

    if (response.ok && data.auth_token) {
      localStorage.setItem('auth_token', data.auth_token)
      setToken(data.auth_token)
      setUser({
        id: data.user_id,
        username: data.username,
        email: data.email,
        phone: data.phone || ''
      })
      return true
    }
    return false
  }

  const logout = async () => {
    if (token) {
      await fetch('http://127.0.0.1:8000/api/auth/logout/', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${token}`
        }
      })
    }
    localStorage.removeItem('auth_token')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, token }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}