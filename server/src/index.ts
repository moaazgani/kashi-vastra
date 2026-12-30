import cors from 'cors'
import express, {
  type ErrorRequestHandler,
  type Request,
  type Response,
} from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: env.clientUrl }))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

const errorHandler: ErrorRequestHandler = (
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

app.use(errorHandler)

app.listen(env.port, () => {
  console.log(`API server listening on port ${env.port}`)
})