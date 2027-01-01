import { useState } from 'react'
import ProductForm from '../components/admin/ProductForm'
import ProductList from '../components/admin/ProductList'
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from '../services/admin.service'
import type { Product, ProductInput } from '../types/product'
import { useProducts } from '../hooks/useProducts'
import AdminOrders from '../components/admin/AdminOrders'

export default function Admin() {
  const { products, loading, error, retry } = useProducts()
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [formRevision, setFormRevision] = useState(0)

  async function saveProduct(product: ProductInput, stockEdited: boolean) {
    if (editingProduct === null) {
      await createProduct(product)
    } else {
      const { stock: _stock, ...productWithoutStock } = product
      await updateProduct(
        editingProduct.id,
        stockEdited ? product : productWithoutStock,
      )
    }

    setEditingProduct(null)
    setFormRevision((revision) => revision + 1)
    retry()
  }

  async function removeProduct(id: string) {
    await deleteProduct(id)
    retry()
  }

  return (
    <section className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--gold)]">
          Product management
        </h1>
        <p className="mt-1 text-[var(--brown)]">
          Add, update, and remove sarees from the collection.
        </p>
      </div>
      <ProductForm
        key={`${editingProduct?.id ?? 'new-product'}:${formRevision}`}
        product={editingProduct}
        onSave={saveProduct}
        onCancel={
          editingProduct === null ? undefined : () => setEditingProduct(null)
        }
      />
      <ProductList
        products={products}
        loading={loading}
        error={error}
        onEdit={setEditingProduct}
        onDelete={removeProduct}
        onRefresh={retry}
      />
      <AdminOrders onStockRestored={retry} />
    </section>
  )
}
