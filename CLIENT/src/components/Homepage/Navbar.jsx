import { useState } from 'react'
import './Navbar.css'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)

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
        <a href="#login" className="btn-login">Login</a>
        <a href="#signup" className="btn-signup">Sign Up</a>
      </div>
    </nav>
  )
}

export default Navbar
