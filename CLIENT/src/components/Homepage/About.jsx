import './About.css'

function About() {
  return (
    <section className="about" id="about">
      <div className="about-text">
        <p className="about-label">About CryptoSphere</p>
        <h2>A powerful platform built for serious crypto investors.</h2>
        <p>CryptoSphere gives you everything you need to trade confidently. Real-time prices, deep market insights, secure wallet management and a seamless trading experience. Whether you're a seasoned trader or just getting started, we've got you covered.</p>
      </div>
      <div className="about-visual">
        <div className="about-mock">
          <div className="mock-stat"><span className="stat-label">Portfolio Value</span><span className="stat-value">$1,24,530</span></div>
          <div className="mock-stat"><span className="stat-label">Total P&L</span><span className="stat-value green">+$12,430</span></div>
          <div className="mock-stat"><span className="stat-label">Active Trades</span><span className="stat-value">8</span></div>
          <div className="mock-bar-chart">
            {[40, 65, 50, 80, 60, 90, 75].map((h, i) => (
              <div key={i} className="bar" style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default About
