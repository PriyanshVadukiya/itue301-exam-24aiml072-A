import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function NavBar() {
  const { customer, token, role, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <Link className="brand" to={token ? (role === 'agent' ? '/agent' : '/my-parcels') : '/'}>
        <span className="brand-mark">SP</span>
        <span>SwiftParcel</span>
      </Link>
      <div className="nav-links">
        {!token && <Link to="/">Login</Link>}
        {token && role !== 'agent' && (
          <>
            <Link to="/book">Book a Parcel</Link>
            <Link to="/my-parcels">My Parcels</Link>
          </>
        )}
        {token && role === 'agent' && <Link to="/agent">Agent Panel</Link>}
        {token && (
          <>
            <span className="nav-user">{customer?.name || 'Account'}</span>
            <button className="logout-button" type="button" onClick={handleLogout}>Logout</button>
          </>
        )}
      </div>
    </nav>
  )
}
