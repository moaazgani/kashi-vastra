import { Router } from 'express'
import {
  getProduct,
  listProducts,
} from '../controllers/products.controller.js'

const productsRoutes = Router()

productsRoutes.get('/', listProducts)
productsRoutes.get('/:id', getProduct)

export default productsRoutes
