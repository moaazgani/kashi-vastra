import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

export default function Footer() {
  const { user } = useAuth()

  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <span className="brand-mark">◆</span>
        <h2>KASHI VASTRA</h2>
        <p>Banarasi sarees from Varanasi.</p>
      </div>
      <div className="footer-links">
        <div>
          <strong>EXPLORE</strong>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop all</Link>
          <Link to="/cart">Cart</Link>
        </div>
        <div>
          <strong>ACCOUNT</strong>
          {user === null ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register">Register</Link>
            </>
          ) : (
            <>
              {user.role === 'ADMIN' && <Link to="/admin">Admin</Link>}
              <Link to="/login">Account</Link>
            </>
          )}
        </div>
      </div>
      <div className="footer-contact">
        <strong>CONTACT</strong>
        <p>Varanasi, Uttar Pradesh</p>
        <span>Kashi Vastra</span>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Kashi Vastra</span>
        <span>All rights reserved</span>
      </div>
    </footer>
  )
}