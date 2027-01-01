import { isProductCategory } from '../types/product.js'
import type {
  CreateProductInput,
  OptionalProductFields,
  UpdateProductInput,
} from '../types/admin-product.js'

const allowedFields = new Set([
  'name',
  'price',
  'stock',
  'category',
  'color',
  'image',
  'description',
  'fabric',
  'weave',
  'length',
  'care',
  'badge',
])

type Parsed<Value> =
  | { valid: true; value: Value }
  | { valid: false }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function hasOwnField(
  value: Record<string, unknown>,
  field: string,
): boolean {
  return Object.prototype.hasOwnProperty.call(value, field)
}

function readName(value: unknown): string | null {
  if (typeof value !== 'string') {
    return null
  }

  const name = value.trim()
  return name.length > 0 && name.length <= 200 ? name : null
}

function readPrice(value: unknown): number | null {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value > 0
    ? value
    : null
}

function readStock(value: unknown): number | null {
  return typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 0
    ? value
    : null
}

function readOptionalStock(value: unknown): Parsed<number | undefined> {
  if (value === undefined) {
    return { valid: true, value: undefined }
  }
  const stock = readStock(value)
  return stock === null
    ? { valid: false }
    : { valid: true, value: stock }
}

function readOptionalText(
  value: unknown,
  maxLength: number,
): Parsed<string | null | undefined> {
  if (value === undefined) {
    return { valid: true, value: undefined }
  }
  if (value === null) {
    return { valid: true, value: null }
  }
  if (typeof value !== 'string') {
    return { valid: false }
  }

  const text = value.trim()
  if (text.length === 0) {
    return { valid: true, value: null }
  }
  return text.length <= maxLength
    ? { valid: true, value: text }
    : { valid: false }
}

function readOptionalCategory(
  value: unknown,
): Parsed<OptionalProductFields['category']> {
  if (value === undefined || value === null) {
    return { valid: true, value }
  }
  return typeof value === 'string' && isProductCategory(value)
    ? { valid: true, value }
    : { valid: false }
}

function readOptionalImage(
  value: unknown,
): Parsed<OptionalProductFields['image']> {
  const image = readOptionalText(value, 2048)
  if (!image.valid || image.value === undefined || image.value === null) {
    return image
  }

  try {
    const url = new URL(image.value)
    return url.protocol === 'https:' &&
      url.hostname.length > 0 &&
      url.username.length === 0 &&
      url.password.length === 0
      ? image
      : { valid: false }
  } catch {
    return { valid: false }
  }
}

function parseOptionalFields(
  value: Record<string, unknown>,
): OptionalProductFields | null {
  const stock = readOptionalStock(value.stock)
  const category = readOptionalCategory(value.category)
  const color = readOptionalText(value.color, 100)
  const image = readOptionalImage(value.image)
  const description = readOptionalText(value.description, 5000)
  const fabric = readOptionalText(value.fabric, 150)
  const weave = readOptionalText(value.weave, 500)
  const length = readOptionalText(value.length, 100)
  const care = readOptionalText(value.care, 1000)
  const badge = readOptionalText(value.badge, 80)

  if (
    !stock.valid ||
    !category.valid ||
    !color.valid ||
    !image.valid ||
    !description.valid ||
    !fabric.valid ||
    !weave.valid ||
    !length.valid ||
    !care.valid ||
    !badge.valid
  ) {
    return null
  }

  return {
    ...(stock.value === undefined ? {} : { stock: stock.value }),
    ...(category.value === undefined ? {} : { category: category.value }),
    ...(color.value === undefined ? {} : { color: color.value }),
    ...(image.value === undefined ? {} : { image: image.value }),
    ...(description.value === undefined
      ? {}
      : { description: description.value }),
    ...(fabric.value === undefined ? {} : { fabric: fabric.value }),
    ...(weave.value === undefined ? {} : { weave: weave.value }),
    ...(length.value === undefined ? {} : { length: length.value }),
    ...(care.value === undefined ? {} : { care: care.value }),
    ...(badge.value === undefined ? {} : { badge: badge.value }),
  }
}

function hasUnknownFields(value: Record<string, unknown>): boolean {
  return Object.keys(value).some((field) => !allowedFields.has(field))
}

export function parseCreateProductInput(
  value: unknown,
): CreateProductInput | null {
  if (!isRecord(value) || hasUnknownFields(value)) {
    return null
  }

  const name = readName(value.name)
  const price = readPrice(value.price)
  const stock = readStock(value.stock)
  const optionalFields = parseOptionalFields(value)
  if (
    name === null ||
    price === null ||
    stock === null ||
    optionalFields === null
  ) {
    return null
  }

  return { ...optionalFields, name, price, stock }
}

export function parseUpdateProductInput(
  value: unknown,
): UpdateProductInput | null {
  if (
    !isRecord(value) ||
    Object.keys(value).length === 0 ||
    hasUnknownFields(value)
  ) {
    return null
  }

  const optionalFields = parseOptionalFields(value)
  if (optionalFields === null) {
    return null
  }
  const updateInput: UpdateProductInput = { ...optionalFields }

  if (hasOwnField(value, 'name')) {
    const name = readName(value.name)
    if (name === null) {
      return null
    }
    updateInput.name = name
  }
  if (hasOwnField(value, 'price')) {
    const price = readPrice(value.price)
    if (price === null) {
      return null
    }
    updateInput.price = price
  }

  return updateInput
}
