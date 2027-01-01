import { getApiUrl } from './api'
import { isRecord } from './response'
import type { ProfileAddress } from '../types/profile'

function isProfileAddress(value: unknown): value is ProfileAddress {
  return (
    isRecord(value) &&
    typeof value.phone === 'string' &&
    typeof value.address === 'string' &&
    typeof value.city === 'string' &&
    typeof value.state === 'string' &&
    typeof value.pincode === 'string'
  )
}

async function readProfileResponse(
  response: Response,
): Promise<ProfileAddress | null> {
  let data: unknown
  try {
    data = await response.json()
  } catch {
    if (response.ok) {
      throw new Error('The profile API returned an invalid response.')
    }
    data = null
  }

  if (!response.ok) {
    const message =
      isRecord(data) && typeof data.error === 'string'
        ? data.error
        : `Profile request failed with status ${response.status}.`
    throw new Error(message)
  }

  if (
    !isRecord(data) ||
    (data.address !== null && !isProfileAddress(data.address))
  ) {
    throw new Error('The profile API returned invalid address details.')
  }

  return data.address
}

export async function getProfileAddress(): Promise<ProfileAddress | null> {
  const response = await fetch(getApiUrl('/api/profile/address'), {
    credentials: 'include',
  })

  return readProfileResponse(response)
}

export async function saveProfileAddress(
  address: ProfileAddress,
): Promise<ProfileAddress> {
  const response = await fetch(getApiUrl('/api/profile/address'), {
    method: 'PUT',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(address),
  })
  const savedAddress = await readProfileResponse(response)

  if (savedAddress === null) {
    throw new Error('The profile API did not return the saved address.')
  }

  return savedAddress
}
