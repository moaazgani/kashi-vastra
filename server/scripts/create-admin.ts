import 'dotenv/config'
import { prisma } from '../src/config/prisma.js'
import { createAdminUser } from '../src/services/auth.service.js'
import { parseRegistrationInput } from '../src/utils/auth-validation.js'

const credentials = parseRegistrationInput({
  name: process.env.ADMIN_NAME,
  email: process.env.ADMIN_EMAIL,
  password: process.env.ADMIN_PASSWORD,
})

async function main(): Promise<void> {
  if (credentials === null) {
    throw new Error(
      'Set valid ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD values in .env.',
    )
  }

  await createAdminUser(credentials)
  console.log('Admin account created.')
}

main()
  .catch((error: unknown) => {
    console.error('Admin account creation failed.', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
