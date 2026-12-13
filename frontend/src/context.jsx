import { createContext, useContext, useState } from 'react'
import api from './services/api'
const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => { try { return JSON.parse(localStorage.getItem('sp_user')) } catch { return null } })
  async function login(email, password) {
    const body = new URLSearchParams({ username: email, password })
    const { data } = await api.post('/auth/login', body, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } })
    localStorage.setItem('sp_token', data.access_token); localStorage.setItem('sp_user', JSON.stringify(data.user)); setUser(data.user)
    return data.user
  }
  async function register(payload) {
    await api.post('/auth/register', payload)
    return login(payload.email, payload.password)
  }
  function logout() { localStorage.removeItem('sp_token'); localStorage.removeItem('sp_user'); setUser(null) }
  return <AuthContext.Provider value={{ user, login, register, logout }}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
