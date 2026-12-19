import { Link, useNavigate, useLocation } from 'react-router-dom'
import './AuthNavbar.css'

const API = import.meta.env.VITE_API_URL

const authTabs = [
  { to: '/dashboard', label: 'Dashboard', icon: '📊' },
  { to: '/market', label: 'Market', icon: '📈' },
  { to: '/news', label: 'News', icon: '📰' },
]

function isActiveTab(to, pathname) {
  return (
    pathname === to ||
    pathname.startsWith(to + '/') ||
    (to === '/market' && pathname.startsWith('/coin/'))
  )
}

// Shared logout: revoke the JWT server-side, then clear local state.
// Used by both the authenticated shell and the public landing navbar.
export function useLogout() {
  const navigate = useNavigate()
  return async () => {
    const token = localStorage.getItem('token')
    try {
      if (token) {
        await fetch(`${API}/api/auth/logout`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        })
      }
    } catch { /* best effort: log out locally regardless */ }
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }
}

// Shell for every authenticated page: desktop sidebar plus a mobile top
// header and bottom tab bar. Page wrappers render their content as
// children of this component.
function AuthNavbar({ children }) {
  const { pathname } = useLocation()
  const handleLogout = useLogout()
  const user = JSON.parse(localStorage.getItem('user'))

  return (
    <div className="auth-layout">
      <aside className="auth-sidebar">
        <div className="auth-brand">
          <img src="/logo-link.png" alt="logo" className="auth-logo" />
          <span>Crypto<span className="auth-sphere">Sphere</span></span>
        </div>
        <nav className="auth-nav">
          {authTabs.map(tab => (
            <Link
              key={tab.to}
              to={tab.to}
              className={`auth-nav-link ${isActiveTab(tab.to, pathname) ? 'active' : ''}`}
            >
              <span className="auth-nav-icon" aria-hidden="true">{tab.icon}</span>
              {tab.label}
            </Link>
          ))}
        </nav>
        <div className="auth-sidebar-footer">
          <p className="auth-username">Hi, {user?.first_name} 👋</p>
          <button className="auth-logout" onClick={handleLogout}>Logout</button>
        </div>
      </aside>

      <header className="auth-mobile-header">
        <div className="auth-brand">
          <img src="/logo-link.png" alt="logo" className="auth-logo" />
          <span>Crypto<span className="auth-sphere">Sphere</span></span>
        </div>
        <div className="auth-mobile-user">
          <span className="auth-username">Hi, {user?.first_name}</span>
          <button className="auth-logout" onClick={handleLogout}>Logout</button>
        </div>
      </header>

      <main className="auth-main">{children}</main>

      <nav className="auth-tabbar" aria-label="Primary navigation">
        {authTabs.map(tab => (
          <Link
            key={tab.to}
            to={tab.to}
            className={`auth-tab ${isActiveTab(tab.to, pathname) ? 'active' : ''}`}
          >
            <span aria-hidden="true">{tab.icon}</span>
            <span>{tab.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  )
}

export default AuthNavbar
