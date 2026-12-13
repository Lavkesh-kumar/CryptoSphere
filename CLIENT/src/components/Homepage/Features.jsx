import './Features.css'

const features = [
  { icon: '📈', title: 'Real-Time Market Data', desc: 'Live prices, market cap, volume and order book depth across 500+ crypto assets.' },
  { icon: '⚡', title: 'Instant Trade Execution', desc: 'Buy and sell crypto instantly with low fees and lightning-fast order execution.' },
  { icon: '📊', title: 'Portfolio Analytics', desc: 'Track your holdings, P&L, asset allocation and performance over time.' },
  { icon: '🔒', title: 'Secure Authentication', desc: 'Your account is protected with authentication and encrypted data storage.' },
]

function Features() {
  return (
    <section className="features" id="features">
      <h2>Our Features</h2>
      <div className="features-grid">
        {features.map((f, i) => (
          <div className="feature-card" key={i}>
            <span className="feature-icon">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Features
