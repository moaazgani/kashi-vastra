import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import { errorHandler } from './middleware/error.middleware.js'
import databaseRoutes from './routes/database.routes.js'
import productsRoutes from './routes/products.routes.js'

const app = express()

app.use(helmet())
app.use(cors({ origin: env.clientUrl }))
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.use('/api/database', databaseRoutes)
app.use('/api/products', productsRoutes)
app.use(errorHandler)

export default app