import type { Request, Response } from 'express'
import { prisma } from '../config/prisma.js'

export async function getDatabaseHealth(
  _request: Request,
  response: Response,
): Promise<void> {
  try {
    await prisma.$queryRaw`SELECT 1`
    response.status(200).json({ status: 'success', database: 'connected' })
  } catch (error) {
    console.error('Database health check failed.', error)
    response
      .status(500)
      .json({ status: 'error', message: 'Database connection failed' })
  }
}
