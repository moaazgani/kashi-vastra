import type { Request, Response } from 'express'
import {
  getProfileAddress,
  saveProfileAddress,
} from '../services/profile.service.js'
import { parseProfileAddress } from '../utils/profile-validation.js'

export async function readProfileAddress(
  request: Request,
  response: Response,
): Promise<void> {
  const userId = request.authUser?.id
  if (userId === undefined) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  const profile = await getProfileAddress(userId)
  if (profile === null) {
    response.status(404).json({ error: 'Profile not found' })
    return
  }

  response.status(200).json(profile)
}

export async function updateProfileAddress(
  request: Request,
  response: Response,
): Promise<void> {
  const userId = request.authUser?.id
  if (userId === undefined) {
    response.status(401).json({ error: 'Authentication required' })
    return
  }

  const address = parseProfileAddress(request.body)
  if (address === null) {
    response.status(400).json({ error: 'Invalid address details' })
    return
  }

  const profile = await saveProfileAddress(userId, address)
  if (profile === null) {
    response.status(404).json({ error: 'Profile not found' })
    return
  }

  response.status(200).json(profile)
}
