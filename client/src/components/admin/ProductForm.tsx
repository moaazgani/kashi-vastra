import { useState, type FormEvent } from 'react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import {
  PRODUCT_CATEGORIES,
  type Product,
  type ProductInput,
} from '../../types/product'
import ProductImagePicker from './ProductImagePicker'

interface ProductFormProps {
  product?: Product | null
  onSave: (product: ProductInput, stockEdited: boolean) => Promise<void>
  onCancel?: () => void
}

interface ProductFormValues {
  name: string
  price: string
  stock: string
  category: string
  color: string
  image: string
  description: string
  fabric: string
  weave: string
  length: string
  care: string
  badge: string
}

type OptionalTextKey =
  | 'color'
  | 'description'
  | 'fabric'
  | 'weave'
  | 'length'
  | 'care'
  | 'badge'
type OptionalFieldKey = OptionalTextKey | 'category'
type MissingFieldKey = OptionalFieldKey | 'image'
type FieldErrors = Partial<Record<keyof ProductFormValues, string>>

const optionalTextFields: {
  key: OptionalTextKey
  label: string
  maxLength: number
}[] = [
  { key: 'color', label: 'Color', maxLength: 100 },
  { key: 'description', label: 'Description', maxLength: 5000 },
  { key: 'fabric', label: 'Fabric', maxLength: 150 },
  { key: 'weave', label: 'Weave', maxLength: 500 },
  { key: 'length', label: 'Length', maxLength: 100 },
  { key: 'care', label: 'Care', maxLength: 1000 },
  { key: 'badge', label: 'Badge', maxLength: 80 },
]

const optionalFieldLabels: { key: MissingFieldKey; label: string }[] = [
  { key: 'category', label: 'Category' },
  { key: 'image', label: 'Product photo' },
  ...optionalTextFields.map(({ key, label }) => ({ key, label })),
]

function initialValues(product?: Product | null): ProductFormValues {
  return {
    name: product?.name ?? '',
    price: product === undefined || product === null ? '' : String(product.price),
    stock: product === undefined || product === null ? '0' : String(product.stock),
    category: product?.category ?? '',
    color: product?.color ?? '',
    image: product?.image ?? '',
    description: product?.description ?? '',
    fabric: product?.fabric ?? '',
    weave: product?.weave ?? '',
    length: product?.length ?? '',
    care: product?.care ?? '',
    badge: product?.badge ?? '',
  }
}

function initialEnabledFields(product?: Product | null): Set<OptionalFieldKey> {
  const enabled = new Set<OptionalFieldKey>()
  for (const { key } of optionalFieldLabels) {
    if (key === 'image') {
      continue
    }
    const value = product?.[key]
    if (typeof value === 'string' && value.trim().length > 0) {
      enabled.add(key)
    }
  }
  return enabled
}

function validate(
  values: ProductFormValues,
  enabledFields: Set<OptionalFieldKey>,
): FieldErrors {
  const errors: FieldErrors = {}
  if (values.name.trim().length === 0 || values.name.trim().length > 200) {
    errors.name = 'Enter a name of up to 200 characters.'
  }

  const price = Number(values.price)
  if (!Number.isSafeInteger(price) || price <= 0) {
    errors.price = 'Enter a positive whole-number price in INR.'
  }

  const stock = Number(values.stock)
  if (!Number.isSafeInteger(stock) || stock < 0) {
    errors.stock = 'Enter a whole-number stock of zero or more.'
  }

  if (
    enabledFields.has('category') &&
    values.category.length > 0 &&
    !PRODUCT_CATEGORIES.some((category) => category === values.category)
  ) {
    errors.category = 'Choose a valid category.'
  }

  for (const field of optionalTextFields) {
    if (!enabledFields.has(field.key)) {
      continue
    }
    const text = values[field.key].trim()
    if (text.length > field.maxLength) {
      errors[field.key] = `${field.label} must be ${field.maxLength} characters or fewer.`
    }
  }

  return errors
}

export default function ProductForm({
  product,
  onSave,
  onCancel,
}: ProductFormProps) {
  const editing = product !== undefined && product !== null
  const [values, setValues] = useState(() => initialValues(product))
  const [enabledFields, setEnabledFields] = useState(
    () => initialEnabledFields(product),
  )
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [requestError, setRequestError] = useState<string | null>(null)
  const [missingFields, setMissingFields] = useState<string[]>([])
  const [stockEdited, setStockEdited] = useState(false)
  const [imageUploading, setImageUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  function updateField(field: keyof ProductFormValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }))
    if (field === 'stock') {
      setStockEdited(true)
    }
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setRequestError(null)
  }

  function toggleField(field: OptionalFieldKey) {
    setEnabledFields((current) => {
      const next = new Set(current)
      if (next.has(field)) {
        next.delete(field)
      } else {
        next.add(field)
      }
      return next
    })
    setFieldErrors((current) => ({ ...current, [field]: undefined }))
    setRequestError(null)
  }

  function getMissingFields(): string[] {
    return optionalFieldLabels
      .filter(({ key }) => {
        if (key === 'image') {
          return values.image.trim().length === 0
        }
        const value = values[key].trim()
        return !enabledFields.has(key) || value.length === 0
      })
      .map(({ label }) => label)
  }

  function buildProductInput(): ProductInput {
    const optionalTextInput: Partial<
      Record<OptionalTextKey, string | null>
    > = {}
    for (const { key } of optionalTextFields) {
      const text = values[key].trim()
      if (text.length > 0 && enabledFields.has(key)) {
        optionalTextInput[key] = text
      } else if (editing) {
        optionalTextInput[key] = null
      }
    }

    const input: ProductInput = {
      name: values.name.trim(),
      price: Number(values.price),
      stock: Number(values.stock),
      ...optionalTextInput,
    }
    if (values.image.trim().length > 0) {
      input.image = values.image.trim()
    } else if (editing) {
      input.image = null
    }
    if (enabledFields.has('category') && values.category.length > 0) {
      const category = PRODUCT_CATEGORIES.find(
        (option) => option === values.category,
      )
      if (category !== undefined) {
        input.category = category
      }
    } else if (editing) {
      input.category = null
    }

    return input
  }

  async function saveProduct() {
    if (imageUploading) {
      setRequestError('Wait for the photo upload to finish before saving.')
      return
    }
    setSaving(true)
    setRequestError(null)
    try {
      await onSave(buildProductInput(), stockEdited)
      setMissingFields([])
    } catch (error: unknown) {
      setRequestError(
        error instanceof Error ? error.message : 'Unable to save product.',
      )
    } finally {
      setSaving(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (imageUploading) {
      setRequestError('Wait for the photo upload to finish before saving.')
      return
    }
    const validationErrors = validate(values, enabledFields)
    setFieldErrors(validationErrors)
    setRequestError(null)
    if (Object.keys(validationErrors).length > 0) {
      return
    }

    const missing = getMissingFields()
    if (missing.length > 0) {
      setMissingFields(missing)
      return
    }

    void saveProduct()
  }

  return (
    <form
      className="space-y-5 rounded-lg border border-[var(--line)] bg-[var(--ivory)] p-4 sm:p-6"
      onSubmit={handleSubmit}
      noValidate
    >
      <div>
        <h2 className="text-xl font-semibold text-[var(--gold)]">
          {editing ? 'Edit saree' : 'Add saree'}
        </h2>
        <p className="mt-1 text-sm text-[var(--brown)]">
          Prices are whole-number amounts in INR.
        </p>
      </div>
      {requestError && (
        <p className="text-sm text-red-700" role="alert">
          {requestError}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Name"
          value={values.name}
          onChange={(event) => updateField('name', event.target.value)}
          error={fieldErrors.name}
          maxLength={200}
          disabled={saving}
          required
        />
        <Input
          label="Price (INR)"
          type="number"
          min={1}
          step={1}
          value={values.price}
          onChange={(event) => updateField('price', event.target.value)}
          error={fieldErrors.price}
          disabled={saving}
          required
        />
        <Input
          label="Stock"
          type="number"
          min={0}
          step={1}
          value={values.stock}
          onChange={(event) => updateField('stock', event.target.value)}
          error={fieldErrors.stock}
          disabled={saving}
          required
        />
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-3">
            <label
              htmlFor="product-category"
              className="text-sm font-medium text-[var(--gold)]"
            >
              Category
            </label>
            <Button
              type="button"
              variant="text"
              onClick={() => toggleField('category')}
              disabled={saving}
              aria-label={`${enabledFields.has('category') ? 'Remove' : 'Add'} category`}
            >
              {enabledFields.has('category') ? 'Remove' : 'Add'}
            </Button>
          </div>
          {enabledFields.has('category') && (
            <>
              <select
                id="product-category"
                value={values.category}
                onChange={(event) => updateField('category', event.target.value)}
                disabled={saving}
                className="block w-full rounded-md border border-[var(--gold)] bg-[var(--ivory)] px-3 py-2 text-[var(--brown)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--line)] disabled:cursor-not-allowed disabled:opacity-60"
                aria-invalid={fieldErrors.category ? true : undefined}
                aria-describedby={
                  fieldErrors.category ? 'product-category-error' : undefined
                }
              >
                <option value="">Choose a category</option>
                {PRODUCT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
              {fieldErrors.category && (
                <p
                  id="product-category-error"
                  className="text-sm text-red-700"
                  role="alert"
                >
                  {fieldErrors.category}
                </p>
              )}
            </>
          )}
        </div>
        <div className="space-y-2 sm:col-span-2">
          <span className="text-sm font-medium text-[var(--gold)]">
            Product photo
          </span>
          <ProductImagePicker
            imageUrl={values.image || undefined}
            onImageChange={(imageUrl) => updateField('image', imageUrl ?? '')}
            onUploadingChange={setImageUploading}
            disabled={saving}
          />
        </div>
        {optionalTextFields.map((field) => (
          <div key={field.key} className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-medium text-[var(--gold)]">
                {field.label}
              </span>
              <Button
                type="button"
                variant="text"
                onClick={() => toggleField(field.key)}
                disabled={saving}
                aria-label={`${enabledFields.has(field.key) ? 'Remove' : 'Add'} ${field.label.toLowerCase()}`}
              >
                {enabledFields.has(field.key) ? 'Remove' : 'Add'}
              </Button>
            </div>
            {enabledFields.has(field.key) && (
              <Input
                id={`product-${field.key}`}
                label={`${field.label} (optional)`}
                value={values[field.key]}
                onChange={(event) => updateField(field.key, event.target.value)}
                error={fieldErrors[field.key]}
                maxLength={field.maxLength}
                className={field.key === 'description' ? 'sm:col-span-2' : ''}
                disabled={saving}
              />
            )}
          </div>
        ))}
      </div>
      {missingFields.length > 0 && (
        <div
          className="space-y-3 rounded-md border border-[var(--line)] bg-[var(--ivory)] p-4"
          role="alert"
        >
          <p className="font-medium text-[var(--brown)]">
            These optional fields are missing:
          </p>
          <ul className="list-inside list-disc text-sm text-[var(--brown)]">
            {missingFields.map((field) => (
              <li key={field}>{field}</li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3">
            <Button
              type="button"
              onClick={() => void saveProduct()}
              disabled={saving || imageUploading}
            >
              {saving ? 'Saving...' : 'Upload anyway'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setMissingFields([])}
              disabled={saving || imageUploading}
            >
              Go back
            </Button>
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          disabled={saving || imageUploading || missingFields.length > 0}
        >
          {saving
            ? 'Saving...'
            : imageUploading
              ? 'Uploading photo...'
              : editing
                ? 'Save changes'
                : 'Add saree'}
        </Button>
        {editing && onCancel && (
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
