import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import LoginPage from './pages/Login'
import SignupPage from './pages/Signup'
import DashboardPage from './pages/Dashboard'
import MarketPage from './pages/Market'
import CoinBuyPage from './pages/CoinBuy'
import CoinSellPage from './pages/CoinSell'
import NewsPage from './pages/News'

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token')
  return token ? children : <Navigate to="/login" />
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<PrivateRoute><DashboardPage /></PrivateRoute>} />
        <Route path="/dashboard/sell/:coinId" element={<PrivateRoute><CoinSellPage /></PrivateRoute>} />
        <Route path="/market" element={<PrivateRoute><MarketPage /></PrivateRoute>} />
        <Route path="/coin/:coinId" element={<PrivateRoute><CoinBuyPage /></PrivateRoute>} />
        <Route path="/news" element={<PrivateRoute><NewsPage /></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
