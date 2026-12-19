import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import './Sell.css'

const API = import.meta.env.VITE_API_URL

function CoinSell() {
  const { coinId } = useParams()
  const navigate = useNavigate()
  const [holding, setHolding] = useState(null)
  const [coin, setCoin] = useState(null)
  const [quantity, setQuantity] = useState('')
  const [selling, setSelling] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token')
        const [portfolioRes, coinRes] = await Promise.all([
          fetch(`${API}/api/user/portfolio`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`https://api.coingecko.com/api/v3/coins/${coinId}`)
        ])
        const portfolioData = await portfolioRes.json()
        const coinData = await coinRes.json()
        if (!portfolioRes.ok) throw new Error(portfolioData.message)
        const stock = portfolioData.data.stocks.find(s => s.stockId === coinId)
        if (!stock) throw new Error('Holding not found')
        setHolding(stock)
        setCoin(coinData)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [coinId])

  const handleSell = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setSelling(true)
    try {
      const price = coin.market_data.current_price.usd
      const trade_amount = parseFloat(quantity) * price
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/api/user/stock/remove`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ stockId: coinId, trade_amount, quantity: parseFloat(quantity) }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      const tx = JSON.parse(localStorage.getItem('transactions') || '[]')
      tx.push({ type: 'sell', coinId, amount: trade_amount, date: new Date().toISOString() })
      localStorage.setItem('transactions', JSON.stringify(tx))
      setSuccess(`Sold successfully! +$${trade_amount.toFixed(2)} credited.`)
      setQuantity('')
      setHolding(prev => ({ ...prev, quantity: prev.quantity - parseFloat(quantity) }))
      setTimeout(() => navigate('/dashboard'), 1500)
    } catch (err) {
      setError(err.message)
    } finally {
      setSelling(false)
    }
  }

  if (loading) return <div className="sell-state">Loading...</div>
  if (error && !holding) return <div className="sell-state error">{error}</div>

  const price = coin?.market_data.current_price.usd || 0
  const currentValue = holding.quantity * price

  return (
    <div className="sell">
      <button className="btn-back" onClick={() => navigate('/dashboard')}>← Back to Dashboard</button>
      <div className="sell-card">
        <div className="sell-header">
          {coin && <img src={coin.image.large} alt={coinId} />}
          <div>
            <h2>{coin?.name || coinId} <span className="coin-sym">{coin?.symbol.toUpperCase()}</span></h2>
            <p className="sell-price">${price.toLocaleString()}</p>
          </div>
        </div>
        <div className="sell-stats">
          <div><span>Holdings</span><span>{holding.quantity.toFixed(6)}</span></div>
          <div><span>Current Value</span><span>${currentValue.toFixed(2)}</span></div>
          <div><span>Invested</span><span>${holding.total_amount.toFixed(2)}</span></div>
        </div>
        <form className="sell-form" onSubmit={handleSell}>
          <label>Quantity to sell</label>
          <input
            type="number"
            step="any"
            min="0"
            max={holding.quantity}
            placeholder={`Max ${holding.quantity.toFixed(6)}`}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
          {quantity > 0 && <p className="sell-estimate">≈ ${(parseFloat(quantity) * price).toFixed(2)} USD</p>}
          {error && <p className="sell-error">{error}</p>}
          {success && <p className="sell-success">{success}</p>}
          <button type="submit" disabled={selling}>{selling ? 'Processing...' : `Sell ${coin?.symbol.toUpperCase() || coinId}`}</button>
        </form>
      </div>
    </div>
  )
}

export default CoinSell
