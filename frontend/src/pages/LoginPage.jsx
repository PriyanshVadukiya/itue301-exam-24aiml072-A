import { useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../api'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      const endpoint = mode === 'login' ? '/api/v1/auth/login' : '/api/v1/auth/register'
      const body = mode === 'login'
        ? { email: form.email, password: form.password }
        : { name: form.name, email: form.email, password: form.password, phone: form.phone }
      const response = await axios.post(`${API_BASE_URL}${endpoint}`, body)

      if (mode === 'register') {
        setMode('login')
        setForm((current) => ({ ...current, password: '', name: '', phone: '' }))
        setSuccess('Registration successful. Please login.')
        return
      }

      login(response.data)
      const payload = response.data?.data || response.data
      const role = payload?.role || payload?.customer?.role || payload?.user?.role || 'customer'
      navigate(role === 'agent' ? '/agent' : '/my-parcels', { replace: true })
    } catch (requestError) {
      setError(
        requestError.response?.data?.message
        || (requestError.code === 'ERR_NETWORK' ? 'Cannot reach the server. Please ensure the backend is running on port 5000.' : 'Authentication failed. Please try again.')
      )
    } finally {
      setLoading(false)
    }
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    setSuccess('')
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-heading">
          <span className="brand-mark large">SP</span>
          <h1>SwiftParcel</h1>
          <p>Courier booking & tracking</p>
        </div>
        <div className="auth-tabs" role="tablist">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Login</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Register</button>
        </div>
        <form className="form" onSubmit={submit}>
          {mode === 'register' && (
            <>
              <label>Name<input name="name" value={form.name} onChange={update} required /></label>
              <label>Phone<input name="phone" value={form.phone} onChange={update} required /></label>
            </>
          )}
          <label>Email<input type="email" name="email" value={form.email} onChange={update} required /></label>
          <label>Password<input type="password" name="password" value={form.password} onChange={update} required /></label>
          {error && <div className="error-message">{error}</div>}
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Register'}
          </button>
          {success && <div className="success-message">{success}</div>}
        </form>
      </section>
    </main>
  )
}
