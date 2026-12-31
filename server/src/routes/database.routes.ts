import { Router } from 'express'
import { getDatabaseHealth } from '../controllers/database.controller.js'

const databaseRoutes = Router()

databaseRoutes.get('/', getDatabaseHealth)

export default databaseRoutes
