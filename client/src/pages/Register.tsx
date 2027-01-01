import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import useAuth from '../hooks/useAuth'
import { getCheckoutReturnTo } from '../utils/checkout-navigation'

export default function Register() {
  const { register, loading: sessionLoading, sessionError, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const returnTo = getCheckoutReturnTo(location.state)
  const [name, setName] = useState('')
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
      await register({ name, email, password })
      navigate(returnTo ?? '/', { replace: true })
    } catch (registrationError: unknown) {
      setError(
        registrationError instanceof Error
          ? registrationError.message
          : 'Unable to create your account. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="mx-auto max-w-md space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold text-[var(--gold)]">
          Create your account
        </h1>
        <p className="text-sm text-[var(--brown)]">
          Join Kashi Vastra to keep your account details together.
        </p>
      </div>
      {(error ?? sessionError) && (
        <p className="text-sm text-red-700" role="alert">
          {error ?? sessionError}
        </p>
      )}
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Input
          label="Name"
          type="text"
          name="name"
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={100}
          required
          disabled={submitting}
        />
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
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={12}
          maxLength={72}
          required
          disabled={submitting}
        />
        <Button type="submit" className="w-full" disabled={submitting}>
          {submitting ? 'Creating account...' : 'Create account'}
        </Button>
      </form>
      <p className="text-sm text-[var(--brown)]">
        Already have an account?{' '}
        <Link
          to="/login"
          state={returnTo === null ? undefined : { returnTo }}
          className="font-medium text-[var(--gold)] underline underline-offset-4"
        >
          Log in
        </Link>
      </p>
    </section>
  )
}
