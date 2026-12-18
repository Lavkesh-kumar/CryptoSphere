import { Link } from 'react-router-dom'
import './CTA.css'

function CTA() {
  return (
    <section className="cta">
      <h2>Ready to Trade the Future?</h2>
      <p>Join millions of investors already shaping the future of finance.</p>
      <Link to="/signup" className="btn-cta">Create Your Free Account</Link>
    </section>
  )
}

export default CTA
