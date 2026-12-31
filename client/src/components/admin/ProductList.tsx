import { useState } from 'react'
import Button from '../ui/Button'
import ProductImage from '../product/ProductImage'
import type { Product } from '../../types/product'

interface ProductListProps {
  products: Product[]
  loading: boolean
  error: string | null
  onEdit: (product: Product) => void
  onDelete: (id: string) => Promise<void>
  onRefresh: () => void
}

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export default function ProductList({
  products,
  loading,
  error,
  onEdit,
  onDelete,
  onRefresh,
}: ProductListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  async function handleDelete(product: Product) {
    if (
      !window.confirm(
        `Delete "${product.name}"? This action cannot be undone.`,
      )
    ) {
      return
    }

    setDeletingId(product.id)
    setDeleteError(null)
    try {
      await onDelete(product.id)
    } catch (error: unknown) {
      setDeleteError(
        error instanceof Error ? error.message : 'Unable to delete product.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return (
      <p className="py-8 text-center text-[var(--gold)]" role="status">
        Loading sarees...
      </p>
    )
  }

  if (error !== null) {
    return (
      <div className="space-y-3 py-4">
        <p className="text-sm text-red-700" role="alert">
          Unable to load sarees: {error}
        </p>
        <Button type="button" variant="outline" onClick={onRefresh}>
          Try again
        </Button>
      </div>
    )
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold text-[var(--gold)]">Sarees</h2>
      {deleteError && (
        <p className="text-sm text-red-700" role="alert">
          {deleteError}
        </p>
      )}
      {products.length === 0 ? (
        <p className="py-8 text-center text-[var(--gold)]" role="status">
          No sarees have been added yet.
        </p>
      ) : (
        <ul className="grid gap-3">
          {products.map((product) => (
            <li
              key={product.id}
              className="flex flex-col gap-4 rounded-lg border border-[var(--line)] bg-[var(--ivory)] p-4 sm:flex-row sm:items-center"
            >
              <ProductImage
                src={product.image}
                alt={product.name}
                className="h-28 w-20 shrink-0 rounded object-cover"
              />
              <div className="min-w-0 flex-1 space-y-1">
                {product.category && (
                  <p className="text-sm font-medium text-[var(--gold)]">
                    {product.category}
                  </p>
                )}
                <h3 className="break-words font-semibold text-[var(--brown)]">
                  {product.name}
                </h3>
                <p className="text-sm text-[var(--brown)]">
                  {priceFormatter.format(product.price)}
                </p>
                <p className="text-sm text-[var(--brown)]">Stock: {product.stock}</p>
                <p className="break-all text-xs text-[var(--gold)]">
                  ID: {product.id}
                </p>
              </div>
              <div className="flex gap-2 sm:shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onEdit(product)}
                  disabled={deletingId !== null}
                >
                  Edit
                </Button>
                <Button
                  type="button"
                  variant="text"
                  className="text-red-700 hover:bg-red-50"
                  onClick={() => void handleDelete(product)}
                  disabled={deletingId !== null}
                >
                  {deletingId === product.id ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
