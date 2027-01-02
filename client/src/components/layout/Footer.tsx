import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import ContactUs from './ContactUs'

export default function Footer() {
  const { user } = useAuth()

  return (
    <footer className="site-footer">
      <div className="footer-brand">
        <h2>KASHI VASTRA</h2>
        <p>Banarasi sarees from Varanasi.</p>
      </div>
        <ContactUs />
      <div className="footer-links">
        <div>
          <strong>EXPLORE</strong>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop all</Link>
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
          <Link to="/shipping-returns">Shipping &amp; Returns</Link>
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
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Kashi Vastra</span>
        <span>All rights reserved</span>
      </div>
    </footer>
  )
}