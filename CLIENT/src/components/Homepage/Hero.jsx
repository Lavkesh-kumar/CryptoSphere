import { Link } from 'react-router-dom'
import './Hero.css'

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <h1>Your Gateway to the <span>Decentralized Future.</span></h1>
        <p>Track, trade, and manage your crypto portfolio with real-time market data, advanced charting, and uncompromising security. Join the next generation of investors.</p>
        <div className="hero-actions">
          <Link to="/signup" className="btn-primary">Get Started</Link>
          <a href="#features" className="btn-secondary">Explore Features</a>
        </div>
      </div>
      <div className="hero-visual">
        <img src="/119081-cryptocurrency-lottie-animation.gif" alt="Crypto Animation" className="hero-gif" />
      </div>
    </section>
  )
}

export default Hero
