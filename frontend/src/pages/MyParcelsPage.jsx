import { useEffect, useState } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import { API_BASE_URL } from '../api'
import { useAuth } from '../context/AuthContext'
import ParcelCard from '../components/ParcelCard'

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('All')
  const { token, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    const fetchParcels = async () => {
      setLoading(true)
      setError('')
      try {
        const response = await axios.get(`${API_BASE_URL}/api/v1/parcels/my`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const payload = response.data?.data || response.data
        setParcels(payload?.parcels || payload || [])
      } catch (requestError) {
        if (requestError.response?.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }
        setError('Unable to load your parcels. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    fetchParcels()
  }, [token, logout, navigate])

  const handleCancel = async (trackingId) => {
    const parcel = parcels.find((item) => item.trackingId === trackingId)
    if (!parcel?._id) return

    try {
      const response = await axios.patch(`${API_BASE_URL}/api/v1/parcels/${parcel._id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      })
      const payload = response.data?.data || response.data
      const updated = payload?.parcel || payload
      setParcels((current) => current.map((item) => item._id === parcel._id ? { ...item, ...updated } : item))
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/', { replace: true })
      } else {
        setError('Unable to cancel this parcel. Please try again.')
      }
    }
  }

  const filteredParcels = filter === 'All' ? parcels : parcels.filter((parcel) => parcel.status === filter)

  return (
    <main className="page-container">
      <header className="page-header">
        <div><span className="eyebrow">Shipments</span><h1>My Parcels</h1></div>
        <label className="filter-control">Status
          <select value={filter} onChange={(event) => setFilter(event.target.value)}>
            <option value="All">All</option>
            <option value="booked">booked</option>
            <option value="in-transit">in-transit</option>
            <option value="out-for-delivery">out-for-delivery</option>
            <option value="delivered">delivered</option>
            <option value="cancelled">cancelled</option>
          </select>
        </label>
      </header>
      {loading && <div className="loading-state">Loading your parcels...</div>}
      {!loading && error && <div className="error-message">{error}</div>}
      {!loading && !error && filteredParcels.length === 0 && <div className="empty-state">No parcels found.</div>}
      {!loading && !error && (
        <section className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </section>
      )}
    </main>
  )
}
