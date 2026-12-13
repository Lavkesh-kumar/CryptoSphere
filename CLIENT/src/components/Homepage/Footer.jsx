import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-brand">
          <p className="brand-name">Crypto<span className="footer-sphere">Sphere</span></p>
          <p className="brand-tagline">Your safe haven in the crypto world.</p>
        </div>
        <div className="footer-links">
          <a href="#about">About Us</a>
          <a href="#features">Features</a>
          <a href="https://github.com/Lavkesh-kumar/CryptoSphere" target="_blank" rel="noreferrer">GitHub</a>
          <a href="mailto:0xlavkesh.builds@gmail.com">Contact</a>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 CryptoSphere. Built By: Lavkesh. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer
