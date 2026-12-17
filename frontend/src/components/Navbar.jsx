import { Link, useLocation, useNavigate } from 'react-router-dom'

function Navbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const isLoggedIn = Boolean(localStorage.getItem('token'))

  function handleLogout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    navigate('/login')
  }

  return (
    <nav aria-label="Main navigation">
      <Link to="/" aria-current={pathname === '/' ? 'page' : undefined}>
        Events
      </Link>

      {isLoggedIn ? (
        <>
          <Link
            to="/my-bookings"
            aria-current={pathname === '/my-bookings' ? 'page' : undefined}
          >
            My Bookings
          </Link>

          <button type="button" onClick={handleLogout}>
            Logout
          </button>
        </>
      ) : (
        <>
          <Link
            to="/login"
            aria-current={pathname === '/login' ? 'page' : undefined}
          >
            Login
          </Link>

          <Link
            to="/signup"
            aria-current={pathname === '/signup' ? 'page' : undefined}
          >
            Create Account
          </Link>
        </>
      )}
    </nav>
  )
}

export default Navbar
