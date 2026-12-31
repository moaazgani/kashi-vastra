import type {
  ErrorRequestHandler,
  Request,
  Response,
} from 'express'

export const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _request: Request,
  response: Response,
  next,
) => {
  if (response.headersSent) {
    next(error)
    return
  }

  const status =
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status < 600
      ? error.status
      : 500

  if (status >= 500) {
    console.error(error)
  }

  response.status(status).json({
    error: status >= 500 ? 'Internal server error' : 'Invalid request',
  })
}