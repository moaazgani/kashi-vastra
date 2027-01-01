import type { ProfileAddress } from '../types/profile.js'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function readText(value: unknown, maxLength: number): string | null {
  if (typeof value !== 'string') {
    return null
  }

  const text = value.trim()
  return text.length > 0 && text.length <= maxLength ? text : null
}

export function parseProfileAddress(value: unknown): ProfileAddress | null {
  if (
    !isRecord(value) ||
    !Object.keys(value).every((key) =>
      ['phone', 'address', 'city', 'state', 'pincode'].includes(key),
    )
  ) {
    return null
  }

  const phone = readText(value.phone, 10)
  const address = readText(value.address, 500)
  const city = readText(value.city, 100)
  const state = readText(value.state, 100)
  const pincode = readText(value.pincode, 6)

  if (
    phone === null ||
    !/^[6-9]\d{9}$/.test(phone) ||
    address === null ||
    city === null ||
    state === null ||
    pincode === null ||
    !/^[1-9]\d{5}$/.test(pincode)
  ) {
    return null
  }

  return { phone, address, city, state, pincode }
}
