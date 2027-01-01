import cors from 'cors'
import cookieParser from 'cookie-parser'
import express from 'express'
import helmet from 'helmet'
import { env } from './config/env.js'
import authRoutes from './routes/auth.routes.js'
import adminProductsRoutes from './routes/admin-products.routes.js'
import adminProductImagesRoutes from './routes/admin-product-images.routes.js'
import { errorHandler } from './middleware/error.middleware.js'
import databaseRoutes from './routes/database.routes.js'
import productsRoutes from './routes/products.routes.js'
import ordersRoutes from './routes/orders.routes.js'
import adminOrdersRoutes from './routes/admin-orders.routes.js'
import profileRoutes from './routes/profile.routes.js'

const app = express();
app.set('trust proxy', 1);

app.use(helmet())
app.use(cors({ origin: env.clientUrl, credentials: true }))
app.use(express.json({ limit: '100kb' }))
app.use(cookieParser())

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok' })
})

app.use('/api/database', databaseRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/profile', profileRoutes)
app.use('/api/admin/products', adminProductsRoutes)
app.use('/api/admin/orders', adminOrdersRoutes)
app.use('/api/admin/product-images', adminProductImagesRoutes)
app.use('/api/products', productsRoutes)
app.use('/api/orders', ordersRoutes)
app.use(errorHandler)

export default app