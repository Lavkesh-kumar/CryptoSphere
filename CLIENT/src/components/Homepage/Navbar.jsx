import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './Navbar.css'

const API = import.meta.env.VITE_API_URL

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user'))

  const handleLogout = async () => {
    const token = localStorage.getItem('token')
    try {
      if (token) {
        await fetch(`${API}/api/auth/logout`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        })
      }
    } catch { /* log out locally regardless */ }
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <img src="/logo-link.png" alt="logo" className="navbar-logo" />
        <span>Crypto<span className="brand-sphere">Sphere</span></span>
      </div>
      <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
      <ul className={`navbar-links ${menuOpen ? 'open' : ''}`}>
        <li><a href="#home">Home</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#features">Features</a></li>
      </ul>
      <div className={`navbar-actions ${menuOpen ? 'open' : ''}`}>
        {user ? (
          <>
            <Link to="/dashboard" className="btn-login">Dashboard</Link>
            <button className="btn-logout" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn-login">Login</Link>
            <Link to="/signup" className="btn-signup">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  )
}

export default Navbar
