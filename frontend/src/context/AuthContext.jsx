import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)
const STORAGE_KEY = 'swiftparcel_auth'

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { customer: null, token: null, role: null }
    } catch {
      return { customer: null, token: null, role: null }
    }
  })

  const login = (data) => {
    const payload = data?.data || data
    const customer = payload?.customer || payload?.user || null
    const token = payload?.token || null
    const role = payload?.role || customer?.role || 'customer'
    const nextAuth = { customer, token, role }

    setAuth(nextAuth)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextAuth))
  }

  const logout = () => {
    setAuth({ customer: null, token: null, role: null })
    localStorage.removeItem(STORAGE_KEY)
  }

  const value = useMemo(() => ({ ...auth, login, logout }), [auth])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
