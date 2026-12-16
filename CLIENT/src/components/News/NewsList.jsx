import { useEffect, useState } from 'react'
import './News.css'

const API = import.meta.env.VITE_API_URL

function NewsList() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const cached = localStorage.getItem('news')
        const cachedAt = localStorage.getItem('news_fetchedAt')
        const TTL = 24 * 60 * 60 * 1000 // 24 hours

        if (cached && cachedAt && (Date.now() - parseInt(cachedAt)) < TTL) {
          setArticles(JSON.parse(cached))
          setLoading(false)
          return
        }

        const token = localStorage.getItem('token')
        const res = await fetch(`${API}/api/news`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.message)
        localStorage.setItem('news', JSON.stringify(data.data))
        localStorage.setItem('news_fetchedAt', Date.now().toString())
        setArticles(data.data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchNews()
  }, [])

  if (loading) return <div className="news-state">Loading news...</div>
  if (error) return <div className="news-state error">{error}</div>

  return (
    <div className="news">
      <h2>Crypto News</h2>
      <div className="news-grid">
        {articles.map((article, i) => (
          <a className="news-card" key={i} href={article.url} target="_blank" rel="noreferrer">
            {article.image && <img src={article.image} alt={article.title} />}
            <div className="news-body">
              <p className="news-source">{article.source?.name}</p>
              <h3>{article.title}</h3>
              <p className="news-desc">{article.description}</p>
              <p className="news-date">{new Date(article.publishedAt).toLocaleDateString()}</p>
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}

export default NewsList
