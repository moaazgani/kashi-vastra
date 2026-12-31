import { createHash } from 'node:crypto'
import { env } from '../config/env.js'

interface ImageFormat {
  extension: string
  mimeType: string
}

function statusError(message: string, status: number): Error {
  return Object.assign(new Error(message), { status })
}

function imageFormat(image: Buffer): ImageFormat | null {
  if (
    image.length >= 3 &&
    image[0] === 0xff &&
    image[1] === 0xd8 &&
    image[2] === 0xff
  ) {
    return { extension: 'jpg', mimeType: 'image/jpeg' }
  }

  if (
    image.length >= 8 &&
    image.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return { extension: 'png', mimeType: 'image/png' }
  }

  if (
    image.length >= 12 &&
    image.toString('ascii', 0, 4) === 'RIFF' &&
    image.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { extension: 'webp', mimeType: 'image/webp' }
  }

  return null
}

function readCloudinaryConfiguration(): {
  cloudName: string
  apiKey: string
  apiSecret: string
} {
  const { cloudinaryCloudName, cloudinaryApiKey, cloudinaryApiSecret } = env
  if (
    !cloudinaryCloudName ||
    !/^[a-zA-Z0-9_-]+$/.test(cloudinaryCloudName) ||
    !cloudinaryApiKey ||
    !cloudinaryApiSecret
  ) {
    throw statusError('Image upload is not configured', 503)
  }

  return {
    cloudName: cloudinaryCloudName,
    apiKey: cloudinaryApiKey,
    apiSecret: cloudinaryApiSecret,
  }
}

function secureUrl(payload: unknown): string | null {
  if (
    typeof payload !== 'object' ||
    payload === null ||
    !('secure_url' in payload) ||
    typeof payload.secure_url !== 'string'
  ) {
    return null
  }

  try {
    const url = new URL(payload.secure_url)
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

export async function uploadImageToCloudinary(
  image: Buffer,
): Promise<string> {
  const format = imageFormat(image)
  if (format === null) {
    throw statusError('Use a JPEG, PNG, or WebP image', 415)
  }

  const { cloudName, apiKey, apiSecret } = readCloudinaryConfiguration()
  const timestamp = Math.floor(Date.now() / 1000)
  const folder = 'kashi-vastra/products'
  const signature = createHash('sha1')
    .update(`folder=${folder}&timestamp=${timestamp}${apiSecret}`)
    .digest('hex')
  const form = new FormData()
  form.append(
    'file',
    new Blob([new Uint8Array(image)], { type: format.mimeType }),
    `product-image.${format.extension}`,
  )
  form.append('api_key', apiKey)
  form.append('folder', folder)
  form.append('timestamp', String(timestamp))
  form.append('signature', signature)

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(30_000),
    },
  )
  if (!response.ok) {
    throw statusError('Cloudinary image upload failed', 502)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw statusError('Cloudinary returned an invalid response', 502)
  }

  const url = secureUrl(payload)
  if (url === null) {
    throw statusError('Cloudinary returned an invalid image URL', 502)
  }

  return url
}
