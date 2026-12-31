import type { Request, Response } from 'express'
import { uploadImageToCloudinary } from '../services/cloudinary.service.js'

export async function uploadProductImage(
  request: Request,
  response: Response,
): Promise<void> {
  if (!Buffer.isBuffer(request.body) || request.body.length === 0) {
    response.status(400).json({ error: 'Choose an image to upload' })
    return
  }

  const imageUrl = await uploadImageToCloudinary(request.body)
  response.status(201).json({ url: imageUrl })
}
