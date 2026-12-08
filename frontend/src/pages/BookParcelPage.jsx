import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../api'
import { useAuth } from '../context/AuthContext'

export default function BookParcelPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [hubs, setHubs] = useState([])
  const [originHubId, setOriginHubId] = useState('')
  const [destinationCity, setDestinationCity] = useState('')
  const [weightKg, setWeightKg] = useState('')
  const [serviceType, setServiceType] = useState('standard')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [trackingId, setTrackingId] = useState('')

  useEffect(() => {
    axios.get(`${API_BASE_URL}/api/v1/hubs`)
      .then((response) => {
        const payload = response.data?.data || response.data
        setHubs(payload?.hubs || payload || [])
      })
      .catch(() => setError('Unable to load available hubs.'))
  }, [])

  const estimate = Math.round((50 + 20 * Number(weightKg || 0)) * (serviceType === 'express' ? 1.5 : 1))

  const submit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setTrackingId('')
    try {
      const response = await axios.post(
        `${API_BASE_URL}/api/v1/parcels`,
        { originHubId, destinationCity, weightKg: Number(weightKg), serviceType },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      const payload = response.data?.data || response.data
      setTrackingId(payload?.trackingId || payload?.parcel?.trackingId || '')
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }
      setError(requestError.response?.data?.message || 'Unable to book parcel. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="page-container">
      <header className="page-header"><div><span className="eyebrow">New shipment</span><h1>Book a Parcel</h1></div></header>
      <section className="booking-layout">
        <form className="form booking-form" onSubmit={submit}>
          <label>Origin hub
            <select value={originHubId} onChange={(event) => setOriginHubId(event.target.value)} required>
              <option value="">Select a hub</option>
              {hubs.map((hub) => (
                <option key={hub._id || hub.id} value={hub._id || hub.id}>
                  {hub.name} ({hub.city}){hub.isOperational ? '' : ' - Non-Operational'}
                </option>
              ))}
            </select>
          </label>
          <label>Destination city<input value={destinationCity} onChange={(event) => setDestinationCity(event.target.value)} required /></label>
          <label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" value={weightKg} onChange={(event) => setWeightKg(event.target.value)} required /></label>
          <label>Service type
            <select value={serviceType} onChange={(event) => setServiceType(event.target.value)}>
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </label>
          {error && <div className="error-message">{error}</div>}
          {trackingId && <div className="success-message">Tracking ID: <strong>{trackingId}</strong></div>}
          <button className="primary-button" type="submit" disabled={loading}>{loading ? 'Booking...' : 'Book Parcel'}</button>
        </form>
        <aside className="estimate-card">
          <span>Estimated charge</span>
          <strong>₹{estimate}</strong>
          <p>Estimated charge: ₹{estimate}</p>
        </aside>
      </section>
    </main>
  )
}
