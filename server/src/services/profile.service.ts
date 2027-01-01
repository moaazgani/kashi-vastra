import { Prisma } from '@prisma/client'
import { prisma } from '../config/prisma.js'
import type { ProfileAddress } from '../types/profile.js'

const addressSelection = {
  phone: true,
  address: true,
  city: true,
  state: true,
  pincode: true,
} as const

function toProfileAddress(
  user: {
    phone: string | null
    address: string | null
    city: string | null
    state: string | null
    pincode: string | null
  },
): ProfileAddress | null {
  const fields = [
    user.phone,
    user.address,
    user.city,
    user.state,
    user.pincode,
  ]

  if (fields.every((field) => field === null)) {
    return null
  }

  return {
    phone: user.phone ?? '',
    address: user.address ?? '',
    city: user.city ?? '',
    state: user.state ?? '',
    pincode: user.pincode ?? '',
  }
}

export async function getProfileAddress(
  userId: string,
): Promise<{ address: ProfileAddress | null } | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: addressSelection,
  })

  return user === null ? null : { address: toProfileAddress(user) }
}

export async function saveProfileAddress(
  userId: string,
  address: ProfileAddress,
): Promise<{ address: ProfileAddress } | null> {
  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: address,
      select: addressSelection,
    })
    const savedAddress = toProfileAddress(user)

    if (savedAddress === null) {
      throw new Error('The saved profile address was empty.')
    }

    return { address: savedAddress }
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      return null
    }

    throw error
  }
}
