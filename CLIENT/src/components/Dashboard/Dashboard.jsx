import { useEffect, useState, useCallback } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import './Dashboard.css'

const API = import.meta.env.VITE_API_URL
const COINGECKO = 'https://api.coingecko.com/api/v3'
const COLORS = ['#f7931a', '#ef4444', '#22c55e', '#3b82f6', '#a855f7', '#ec4899', '#14b8a6']

const navLinks = [
  { to: '/dashboard', label: '📊 Dashboard' },
  { to: '/market',    label: '📈 Market'    },
  { to: '/news',      label: '📰 News'      },
]

function Dashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = JSON.parse(localStorage.getItem('user'))

  const [portfolio, setPortfolio] = useState(null)
  const [liveData, setLiveData] = useState({})
  const [topMovers, setTopMovers] = useState([])
  const [loading, setLoading] = useState(true)
  const [liveStatus, setLiveStatus] = useState('connecting')
  const [error, setError] = useState('')
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('transactions')
    return saved ? JSON.parse(saved) : []
  })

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

  const fetchPortfolio = useCallback(async (retries = 3) => {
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
      await fetchLivePrices(data.data.stocks)
    } catch (err) {
      if (retries > 0) setTimeout(() => fetchPortfolio(retries - 1), 1500)
      else setError('Failed to load portfolio. Please refresh.')
    } finally {
      setLoading(false)
    }
  }, [navigate])

  const fetchLivePrices = useCallback(async (stocks) => {
    if (!stocks?.length) {
      setLiveStatus('live')
      return
    }
    try {
      const ids = stocks.map(s => encodeURIComponent(s.stockId)).join(',')
      const res = await fetch(`${COINGECKO}/coins/markets?vs_currency=usd&ids=${ids}&sparkline=true`)
      const data = await res.json()
      if (!Array.isArray(data) || data.length === 0) return
      const map = {}
      data.forEach(c => { map[c.id] = c })
      setLiveData(map)
      setLiveStatus('live')
    } catch {
      setLiveStatus('connecting')
    }
  }, [])

  const fetchTopMovers = useCallback(async () => {
    try {
      const res = await fetch(`${COINGECKO}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=10&page=1`)
      const data = await res.json()
      const sorted = [...data].sort((a, b) => Math.abs(b.price_change_percentage_24h) - Math.abs(a.price_change_percentage_24h))
      setTopMovers(sorted.slice(0, 5))
    } catch {}
  }, [])

  useEffect(() => {
    fetchPortfolio()
    fetchTopMovers()
  }, [fetchPortfolio, fetchTopMovers])

  // auto refresh live prices every 30s
  useEffect(() => {
    if (!portfolio?.stocks?.length) return
    const interval = setInterval(() => fetchLivePrices(portfolio.stocks), 30000)
    return () => clearInterval(interval)
  }, [portfolio, fetchLivePrices])

  const sidebar = (
    <aside className="dash-sidebar">
      <div className="dash-brand">
        <img src="/logo-link.png" alt="logo" className="dash-logo" />
        <span>Crypto<span className="dash-sphere">Sphere</span></span>
      </div>
      <nav className="dash-nav">
        {navLinks.map(link => (
          <Link key={link.to} to={link.to}
            className={`dash-nav-link ${location.pathname === link.to ? 'active' : ''}`}>
            {link.label}
          </Link>
        ))}
      </nav>
      <div className="dash-sidebar-footer">
        <p className="dash-username">Hi, {user?.first_name} 👋</p>
        <button className="dash-logout" onClick={handleLogout}>Logout</button>
      </div>
    </aside>
  )

  if (loading) return (
    <div className="dash-layout">{sidebar}
      <main className="dash-main"><div className="dash-state">Loading portfolio...</div></main>
    </div>
  )
  if (error) return (
    <div className="dash-layout">{sidebar}
      <main className="dash-main"><div className="dash-state error">{error}</div></main>
    </div>
  )

  // ── Computed values ──
  const totalInvested = portfolio.stocks.reduce((sum, s) => sum + s.total_amount, 0)

  const portfolioValue = portfolio.stocks.reduce((sum, s) => {
    const price = liveData[s.stockId]?.current_price || 0
    return sum + s.quantity * price
  }, 0)

  const totalPnL = portfolioValue - totalInvested

  // Line chart data — simulate 7 day performance from invested vs current
  const perfData = portfolio.stocks.length
    ? Array.from({ length: 7 }, (_, i) => ({
        day: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i],
        value: parseFloat((totalInvested + (totalPnL * (i + 1)) / 7).toFixed(2)),
      }))
    : []

  // Donut chart data
  const donutData = portfolio.stocks.map(s => ({
    name: s.stockId,
    value: parseFloat((liveData[s.stockId]
      ? s.quantity * liveData[s.stockId].current_price
      : s.total_amount).toFixed(2)),
  }))

  return (
    <div className="dash-layout">
      {sidebar}
      <main className="dash-main">

        {/* ── Row 0: Header ── */}
        <div className="dash-header-row">
          <div>
            <h2>My Dashboard</h2>
            <span className={`live-badge ${liveStatus}`}>
              <span className="live-dot" /> {liveStatus === 'live' ? 'Live' : liveStatus === 'connecting' ? 'Connecting...' : 'Offline'}
            </span>
          </div>
          <div className="dash-header-actions">
            <button className="btn-deposit" onClick={() => alert('Deposit feature coming soon!')}>+ Deposit Credits</button>
          </div>
        </div>

        {/* ── Row 1: KPI Cards ── */}
        <div className="dash-kpis">
          <div className="kpi-card">
            <span className="kpi-label">Portfolio Value</span>
            <span className="kpi-value">${portfolioValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Total P&L</span>
            <span className={`kpi-value ${totalPnL >= 0 ? 'green' : 'red'}`}>
              {totalPnL >= 0 ? '+' : ''}${totalPnL.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Available Credits</span>
            <span className="kpi-value">${portfolio.credits.toLocaleString()}</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-label">Total Invested</span>
            <span className="kpi-value">${totalInvested.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* ── Row 2: Charts ── */}
        <div className="dash-charts">
          <div className="chart-card chart-line">
            <h3>Portfolio Performance</h3>
            {perfData.length ? (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={perfData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e1e1e" />
                  <XAxis dataKey="day" stroke="#555" tick={{ fontSize: 12 }} />
                  <YAxis stroke="#555" tick={{ fontSize: 12 }} tickFormatter={v => `$${(v/1000).toFixed(1)}k`} />
                  <Tooltip
                    contentStyle={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: 8 }}
                    labelStyle={{ color: '#aaa' }}
                    formatter={v => [`$${v.toLocaleString()}`, 'Value']}
                  />
                  <Line type="monotone" dataKey="value" stroke="#f7931a" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : <p className="chart-empty">Buy coins to see performance</p>}
          </div>
          <div className="chart-card chart-donut">
            <h3>Asset Allocation</h3>
            {donutData.length ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={donutData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                    {donutData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ background: '#161616', border: '1px solid #2a2a2a', borderRadius: 8 }}
                    formatter={v => [`$${v.toLocaleString()}`, 'Value']}
                  />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '0.78rem', color: '#aaa' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <p className="chart-empty">No holdings yet</p>}
          </div>
        </div>

        {/* ── Row 3: Holdings Table ── */}
        <div className="dash-section-header">
          <h3>My Holdings</h3>
          <button className="btn-market" onClick={() => navigate('/market')}>Browse Market →</button>
        </div>
        {portfolio.stocks.length === 0 ? (
          <p className="dash-empty">No holdings yet. <span onClick={() => navigate('/market')}>Browse Market</span></p>
        ) : (
          <div className="holdings-table">
            <div className="holdings-header">
              <span>Coin</span>
              <span>Quantity</span>
              <span>Avg. Buy</span>
              <span>Live Price</span>
              <span>P&L</span>
              <span>Sparkline</span>
              <span>Actions</span>
            </div>
            {portfolio.stocks.map((stock) => {
              const live = liveData[stock.stockId]
              const livePrice = live?.current_price || 0
              const avgBuy = stock.total_amount / stock.quantity
              const pnl = (livePrice - avgBuy) * stock.quantity
              const sparkline = live?.sparkline_in_7d?.price || []
              const sparkMin = Math.min(...sparkline)
              const sparkMax = Math.max(...sparkline)
              const sparkPoints = sparkline
                .filter((_, i) => i % Math.ceil(sparkline.length / 20) === 0)
                .map((p, i, arr) => {
                  const x = (i / (arr.length - 1)) * 80
                  const y = 20 - ((p - sparkMin) / (sparkMax - sparkMin || 1)) * 18
                  return `${x},${y}`
                }).join(' ')

              return (
                <div className="holdings-row" key={stock.stockId}>
                  <span className="coin-id">{stock.stockId}</span>
                  <span>{stock.quantity.toFixed(6)}</span>
                  <span>${avgBuy.toFixed(4)}</span>
                  <span>${livePrice.toLocaleString()}</span>
                  <span className={pnl >= 0 ? 'green' : 'red'}>
                    {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)}
                  </span>
                  <span className="sparkline-cell">
                    {sparkPoints ? (
                      <svg width="80" height="20" viewBox="0 0 80 20">
                        <polyline points={sparkPoints} fill="none"
                          stroke={pnl >= 0 ? '#22c55e' : '#ef4444'} strokeWidth="1.5" />
                      </svg>
                    ) : '—'}
                  </span>
                  <span className="holdings-actions">
                    <button className="btn-buy-sm" onClick={() => navigate(`/coin/${stock.stockId}`)}>Buy</button>
                    <button className="btn-sell" onClick={() => navigate(`/dashboard/sell/${stock.stockId}`)}>Sell</button>
                  </span>
                </div>
              )
            })}
          </div>
        )}

        {/* ── Row 4: Transactions + Top Movers ── */}
        <div className="dash-bottom">
          <div className="dash-transactions">
            <h3>Recent Transactions</h3>
            {transactions.length === 0 ? (
              <p className="dash-empty">No transactions yet.</p>
            ) : (
              <div className="tx-list">
                {transactions.slice(-4).reverse().map((tx, i) => (
                  <div className="tx-row" key={i}>
                    <div className="tx-left">
                      <span className={`tx-icon tx-icon--${tx.type}`}>{tx.type === 'buy' ? '↓' : '↑'}</span>
                      <span className="tx-coin">{tx.coinId}</span>
                    </div>
                    <div className="tx-right">
                      <span className={`tx-amount ${tx.type === 'buy' ? 'red' : 'green'}`}>
                        {`${tx.type === 'buy' ? '-' : '+'}$${Number(tx.amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
                      </span>
                      <span className="tx-date">{new Date(tx.date).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="dash-movers">
            <h3>Top Movers</h3>
            <div className="movers-list">
              {topMovers.map(coin => (
                <div className="mover-row" key={coin.id} onClick={() => navigate(`/coin/${coin.id}`)}>
                  <img src={coin.image} alt={coin.name} />
                  <span className="mover-name">{coin.symbol.toUpperCase()}</span>
                  <span className="mover-price">${coin.current_price.toLocaleString()}</span>
                  <span className={coin.price_change_percentage_24h >= 0 ? 'green' : 'red'}>
                    {coin.price_change_percentage_24h?.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </main>
    </div>
  )
}

export default Dashboard
