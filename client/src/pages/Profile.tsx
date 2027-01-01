import { useEffect, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import useAuth from '../hooks/useAuth'
import {
  getProfileAddress,
  saveProfileAddress,
} from '../services/profile.service'
import type { ProfileAddress } from '../types/profile'

const emptyAddress: ProfileAddress = {
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
}

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Unable to complete the profile request.'
}

export default function Profile() {
  const { user, loading: sessionLoading } = useAuth()
  const [savedAddress, setSavedAddress] = useState<ProfileAddress | null>(null)
  const [formAddress, setFormAddress] = useState<ProfileAddress>(emptyAddress)
  const [loadingAddress, setLoadingAddress] = useState(true)
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loadAttempt, setLoadAttempt] = useState(0)

  useEffect(() => {
    if (sessionLoading || user === null) {
      return
    }

    let active = true

    getProfileAddress()
      .then((address) => {
        if (active) {
          setSavedAddress(address)
          setFormAddress(address ?? emptyAddress)
          setEditing(address === null)
        }
      })
      .catch((loadError: unknown) => {
        if (active) {
          setLoadError(errorMessage(loadError))
        }
      })
      .finally(() => {
        if (active) {
          setLoadingAddress(false)
        }
      })

    return () => {
      active = false
    }
  }, [loadAttempt, sessionLoading, user])

  if (sessionLoading) {
    return (
      <p className="py-12 text-center text-[var(--muted)]" role="status">
        Checking your session...
      </p>
    )
  }

  if (user === null) {
    return <Navigate to="/login" state={{ returnTo: '/profile' }} replace />
  }

  function updateAddress(field: keyof ProfileAddress, value: string) {
    setFormAddress((currentAddress) => ({
      ...currentAddress,
      [field]: value,
    }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    setError(null)

    try {
      const address = await saveProfileAddress(formAddress)
      setSavedAddress(address)
      setFormAddress(address)
      setEditing(false)
    } catch (saveError: unknown) {
      setError(errorMessage(saveError))
    } finally {
      setSaving(false)
    }
  }

  function cancelEdit() {
    setFormAddress(savedAddress ?? emptyAddress)
    setEditing(false)
    setError(null)
  }

  function retryAddressLoad() {
    setLoadError(null)
    setLoadingAddress(true)
    setLoadAttempt((attempt) => attempt + 1)
  }

  if (loadingAddress) {
    return (
      <p className="py-12 text-center text-[var(--muted)]" role="status">
        Loading your profile...
      </p>
    )
  }

  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--warm)]">
          Your account
        </p>
        <h1 className="font-serif text-3xl text-[var(--brown)]">Profile</h1>
      </header>

      <section className="grid gap-4 border border-[var(--line)] bg-[var(--ivory)] p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Name
          </h2>
          <p className="mt-1 break-words text-[var(--brown)]">{user.name}</p>
        </div>
        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--muted)]">
            Email
          </h2>
          <p className="mt-1 break-words text-[var(--brown)]">{user.email}</p>
        </div>
      </section>

      <section className="border border-[var(--line)] bg-[var(--ivory)] p-5 sm:p-6">
        <header className="mb-5 flex items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl text-[var(--brown)]">
              Delivery address
            </h2>
            {loadError === null && savedAddress === null && (
              <p className="mt-1 text-sm text-[var(--muted)]">
                Add an address to your profile.
              </p>
            )}
          </div>
          {loadError === null && savedAddress !== null && !editing && (
            <Button
              type="button"
              variant="outline"
              className="min-h-10 px-4 text-sm"
              onClick={() => {
                setFormAddress(savedAddress)
                setEditing(true)
                setError(null)
              }}
            >
              Edit
            </Button>
          )}
        </header>

        {loadError !== null ? (
          <div className="space-y-3">
            <p className="text-sm text-red-700" role="alert">
              Unable to load your saved address: {loadError}
            </p>
            <Button type="button" variant="outline" onClick={retryAddressLoad}>
              Try again
            </Button>
          </div>
        ) : (
          <>
            {error !== null && (
              <p className="mb-4 text-sm text-red-700" role="alert">
                {error}
              </p>
            )}

            {savedAddress !== null && !editing ? (
              <address className="space-y-1 break-words text-sm not-italic leading-relaxed text-[var(--brown)]">
                <p>{savedAddress.phone}</p>
                <p>{savedAddress.address}</p>
                <p>
                  {savedAddress.city}, {savedAddress.state}{' '}
                  {savedAddress.pincode}
                </p>
                <p>India</p>
              </address>
            ) : (
              <form className="space-y-4" onSubmit={handleSubmit}>
                  <Input
                  label="Phone"
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  value={formAddress.phone}
                  onChange={(event) =>
                    updateAddress('phone', event.target.value)
                  }
                  pattern="[6-9][0-9]{9}"
                  maxLength={10}
                  required
                  disabled={saving}
                />
                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-address"
                    className="block text-sm font-medium text-[var(--gold)]"
                  >
                    Address
                  </label>
                  <textarea
                    id="profile-address"
                    name="address"
                    autoComplete="street-address"
                    rows={3}
                    maxLength={500}
                    value={formAddress.address}
                    onChange={(event) =>
                      updateAddress('address', event.target.value)
                    }
                    required
                    disabled={saving}
                    className="block w-full resize-y rounded-md border border-[var(--gold)] bg-[var(--ivory)] px-3 py-2 text-[var(--brown)] focus-visible:border-[var(--gold)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--line)] disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="City"
                    name="city"
                    autoComplete="address-level2"
                    maxLength={100}
                    value={formAddress.city}
                    onChange={(event) =>
                      updateAddress('city', event.target.value)
                    }
                    required
                    disabled={saving}
                  />
                  <Input
                    label="State"
                    name="state"
                    autoComplete="address-level1"
                    maxLength={100}
                    value={formAddress.state}
                    onChange={(event) =>
                      updateAddress('state', event.target.value)
                    }
                    required
                    disabled={saving}
                  />
                </div>
              <Input
                  label="PIN code"
                  name="pincode"
                  autoComplete="postal-code"
                  inputMode="numeric"
                  pattern="[1-9][0-9]{5}"
                  maxLength={6}
                  value={formAddress.pincode}
                  onChange={(event) =>
                    updateAddress('pincode', event.target.value)
                  }
                  required
                  disabled={saving}
                />
                <div className="flex flex-wrap gap-3">
                  <Button type="submit" disabled={saving}>
                    {saving ? 'Saving...' : 'Save address'}
                  </Button>
                  {savedAddress !== null && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={saving}
                      onClick={cancelEdit}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </form>
            )}
          </>
        )}
      </section>
    </section>
  )
}
