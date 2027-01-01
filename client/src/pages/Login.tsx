import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import useAuth from '../hooks/useAuth'
import { getCheckoutReturnTo } from '../utils/checkout-navigation'

export default function Login() {
  const { login, loading: sessionLoading, sessionError, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const returnTo = getCheckoutReturnTo(location.state)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (sessionLoading) {
    return (
      <p className="py-12 text-center text-[var(--gold)]" role="status">
        Checking your session...
      </p>
    )
  }

  if (user !== null) {
    return (
      <Navigate
        to={returnTo ?? (user.role === 'ADMIN' ? '/admin' : '/')}
        replace
      />
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const authenticatedUser = await login({ email, password })
      navigate(
        returnTo ?? (authenticatedUser.role === 'ADMIN' ? '/admin' : '/'),
        { replace: true },
      )
    } catch (loginError: unknown) {
      setError(
        loginError instanceof Error
          ? loginError.message
          : 'Unable to log in. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-[var(--gold)]">Log in</h1>
        <p className="text-sm text-[var(--brown)]">
          Sign in to your Kashi Vastra account.
        </p>
      </div>
      {(error ?? sessionError) && (
        <p className="text-sm text-red-700" role="alert">
          {error ?? sessionError}
        </p>
      )}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
          disabled={submitting}
        />
        <Input
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={12}
          maxLength={72}
          required
          disabled={submitting}
        />
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </Button>
      </form>
      <p className="text-sm text-[var(--brown)]">
        New to Kashi Vastra?{' '}
        <Link
          to="/register"
          state={returnTo === null ? undefined : { returnTo }}
          className="font-medium text-[var(--gold)] underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </section>
  )
}
