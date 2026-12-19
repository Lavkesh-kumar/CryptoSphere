import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useLogout } from '../Auth/AuthNavbar'
import './Navbar.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const handleLogout = useLogout()
  const location = useLocation()
  const user = JSON.parse(localStorage.getItem('user'))

  // Close the menu whenever the route changes.
  useEffect(() => { setMenuOpen(false) }, [location])

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <img src="/logo-link.png" alt="logo" className="navbar-logo" />
        <span>Crypto<span className="brand-sphere">Sphere</span></span>
      </div>
      <button
        className="menu-toggle"
        aria-label="Toggle navigation menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen(!menuOpen)}
      >☰</button>
      {/* Any link/button tapped inside closes the menu */}
      <div className={`navbar-menu ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(false)}>
        <ul className="navbar-links">
          <li><a href="#home">Home</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#features">Features</a></li>
        </ul>
        <div className="navbar-actions">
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
      </div>
    </nav>
  )
}

export default Navbar
