import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import './CoinBuy.css'

const API = import.meta.env.VITE_API_URL

function CoinBuy() {
  const { coinId } = useParams()
  const navigate = useNavigate()
  const [coin, setCoin] = useState(null)
  const [amount, setAmount] = useState('')
  const [loading, setLoading] = useState(true)
  const [buying, setBuying] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const fetchCoin = async () => {
      try {
        const res = await fetch(`https://api.coingecko.com/api/v3/coins/${coinId}`)
        const data = await res.json()
        if (!res.ok) throw new Error('Coin not found')
        setCoin(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchCoin()
  }, [coinId])

  const handleBuy = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setBuying(true)
    try {
      const price = coin.market_data.current_price.usd
      const quantity = parseFloat(amount) / price
      const token = localStorage.getItem('token')
      const res = await fetch(`${API}/api/user/stock/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ stockId: coinId, trade_amount: parseFloat(amount), quantity }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      const tx = JSON.parse(localStorage.getItem('transactions') || '[]')
      tx.push({ type: 'buy', coinId, amount: parseFloat(amount), date: new Date().toISOString() })
      localStorage.setItem('transactions', JSON.stringify(tx))
      setSuccess('Purchase successful!')
      setAmount('')
      setTimeout(() => navigate('/dashboard'), 1500)
    } catch (err) {
      setError(err.message)
    } finally {
      setBuying(false)
    }
  }

  if (loading) return <div className="coinbuy-state">Loading coin data...</div>
  if (error && !coin) return <div className="coinbuy-state error">{error}</div>

  const price = coin.market_data.current_price.usd
  const change = coin.market_data.price_change_percentage_24h

  return (
    <div className="coinbuy">
      <button className="btn-back" onClick={() => navigate('/market')}>← Back to Market</button>
      <div className="coinbuy-card">
        <div className="coinbuy-header">
          <img src={coin.image.large} alt={coin.name} />
          <div>
            <h2>{coin.name} <span className="coin-sym">{coin.symbol.toUpperCase()}</span></h2>
            <p className="coinbuy-price">${price.toLocaleString()} <span className={change >= 0 ? 'green' : 'red'}>{change?.toFixed(2)}%</span></p>
          </div>
        </div>
        <form className="coinbuy-form" onSubmit={handleBuy}>
          <label>Amount to invest (USD)</label>
          <input
            type="number"
            min="10"
            placeholder="Min $10"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
          {amount >= 10 && <p className="coinbuy-estimate">≈ {(parseFloat(amount) / price).toFixed(6)} {coin.symbol.toUpperCase()}</p>}
          {error && <p className="coinbuy-error">{error}</p>}
          {success && <p className="coinbuy-success">{success}</p>}
          <button type="submit" disabled={buying}>{buying ? 'Processing...' : `Buy ${coin.symbol.toUpperCase()}`}</button>
        </form>
      </div>
    </div>
  )
}

export default CoinBuy
