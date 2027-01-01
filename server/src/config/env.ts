import 'dotenv/config'

function getPort(value: string | undefined): number {
  if (!value) {
    throw new Error('PORT is required.')
  }

  const port = Number(value)
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.')
  }

  return port
}

function getClientUrl(value: string | undefined): string {
  if (!value) {
    throw new Error('CLIENT_URL is required.')
  }

  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error('CLIENT_URL must be a valid HTTP or HTTPS origin.')
  }

  if (
    (url.protocol !== 'http:' && url.protocol !== 'https:') ||
    url.username ||
    url.password ||
    url.pathname !== '/' ||
    url.search ||
    url.hash
  ) {
    throw new Error('CLIENT_URL must be a valid HTTP or HTTPS origin.')
  }

  return url.origin
}

function getJwtSecret(value: string | undefined): string {
  if (!value || Buffer.byteLength(value, 'utf8') < 32) {
    throw new Error('JWT_SECRET must contain at least 32 bytes.')
  }

  return value
}

export const env = {
  port: getPort(process.env.PORT),
  clientUrl: getClientUrl(process.env.CLIENT_URL),
  jwtSecret: getJwtSecret(process.env.JWT_SECRET),
  cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME,
  cloudinaryApiKey: process.env.CLOUDINARY_API_KEY,
  cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET,
  brevoApiKey: process.env.BREVO_API_KEY,
  brevoSenderEmail: process.env.BREVO_SENDER_EMAIL,
  adminNotifyEmail: process.env.ADMIN_NOTIFY_EMAIL,
  isProduction: process.env.NODE_ENV === 'production',
}
