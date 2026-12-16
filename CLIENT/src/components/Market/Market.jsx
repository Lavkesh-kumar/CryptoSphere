import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Market.css'

const COINGECKO = 'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1'

function Market() {
  const navigate = useNavigate()
  const [coins, setCoins] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchCoins = async () => {
      try {
        const res = await fetch(COINGECKO)
        const data = await res.json()
        if (!res.ok) throw new Error('Failed to fetch market data')
        setCoins(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchCoins()
  }, [])

  const filtered = coins.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.symbol.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="market-state">Loading market data...</div>
  if (error) return <div className="market-state error">{error}</div>

  return (
    <div className="market">
      <h2>Market</h2>
      <input
        className="market-search"
        type="text"
        placeholder="Search coins..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="market-table">
        <div className="market-header">
          <span>#</span>
          <span>Coin</span>
          <span>Price</span>
          <span>24h %</span>
          <span>Market Cap</span>
          <span>Action</span>
        </div>
        {filtered.map((coin, i) => (
          <div className="market-row" key={coin.id}>
            <span className="rank">{i + 1}</span>
            <div className="coin-info">
              <img src={coin.image} alt={coin.name} />
              <div>
                <span className="coin-name">{coin.name}</span>
                <span className="coin-symbol">{coin.symbol.toUpperCase()}</span>
              </div>
            </div>
            <span>${coin.current_price.toLocaleString()}</span>
            <span className={coin.price_change_percentage_24h >= 0 ? 'green' : 'red'}>
              {coin.price_change_percentage_24h?.toFixed(2)}%
            </span>
            <span>${(coin.market_cap / 1e9).toFixed(2)}B</span>
            <button className="btn-buy" onClick={() => navigate(`/coin/${coin.id}`)}>Buy</button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Market
