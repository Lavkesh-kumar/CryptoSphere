import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Dashboard.css'

const API = import.meta.env.VITE_API_URL

function Dashboard() {
  const navigate = useNavigate()
  const [portfolio, setPortfolio] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchPortfolio = async (retries = 3) => {
      try {
        const token = localStorage.getItem('token')
        if (!token) return navigate('/login')
        const res = await fetch(`${API}/api/user/portfolio`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (res.status === 401) {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
          return navigate('/login')
        }
        if (!res.ok) throw new Error(data.message)
        setPortfolio(data.data)
      } catch (err) {
        if (retries > 0) {
          setTimeout(() => fetchPortfolio(retries - 1), 1500)
        } else {
          setError('Failed to load portfolio. Please refresh.')
        }
      } finally {
        setLoading(false)
      }
    }
    fetchPortfolio()
  }, [])

  if (loading) return <div className="dash-state">Loading portfolio...</div>
  if (error) return <div className="dash-state error">{error}</div>

  const totalInvested = portfolio.stocks.reduce((sum, s) => sum + s.total_amount, 0)

  return (
    <div className="dashboard">
      <h2>My Dashboard</h2>

      <div className="dash-summary">
        <div className="dash-card">
          <span className="dash-label">Available Credits</span>
          <span className="dash-value">${portfolio.credits.toLocaleString()}</span>
        </div>
        <div className="dash-card">
          <span className="dash-label">Total Invested</span>
          <span className="dash-value">${totalInvested.toLocaleString()}</span>
        </div>
        <div className="dash-card">
          <span className="dash-label">Holdings</span>
          <span className="dash-value">{portfolio.stocks.length}</span>
        </div>
      </div>

      <h3 className="dash-section-title">My Holdings</h3>
      {portfolio.stocks.length === 0 ? (
        <p className="dash-empty">No holdings yet. <span onClick={() => navigate('/market')}>Browse Market</span></p>
      ) : (
        <div className="holdings-table">
          <div className="holdings-header">
            <span>Coin</span>
            <span>Quantity</span>
            <span>Invested</span>
            <span>Action</span>
          </div>
          {portfolio.stocks.map((stock) => (
            <div className="holdings-row" key={stock.stockId}>
              <span className="coin-id">{stock.stockId}</span>
              <span>{stock.quantity.toFixed(6)}</span>
              <span>${stock.total_amount.toLocaleString()}</span>
              <button className="btn-sell" onClick={() => navigate(`/dashboard/sell/${stock.stockId}`)}>Sell</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Dashboard
