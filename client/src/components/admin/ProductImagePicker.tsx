import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
} from 'react'
import Button from '../ui/Button'
import ProductImage from '../product/ProductImage'
import { uploadProductImage } from '../../services/admin.service'

interface ProductImagePickerProps {
  imageUrl?: string
  disabled?: boolean
  onImageChange: (imageUrl: string | null) => void
  onUploadingChange: (uploading: boolean) => void
}

const acceptedImageTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
])
const maxImageSize = 8 * 1024 * 1024

export default function ProductImagePicker({
  imageUrl,
  disabled = false,
  onImageChange,
  onUploadingChange,
}: ProductImagePickerProps) {
  const fileInput = useRef<HTMLInputElement>(null)
  const previewObjectUrl = useRef<string | null>(null)
  const [localPreview, setLocalPreview] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(
    () => () => {
      if (previewObjectUrl.current !== null) {
        URL.revokeObjectURL(previewObjectUrl.current)
      }
    },
    [],
  )

  function setPreview(url: string | null) {
    if (previewObjectUrl.current !== null) {
      URL.revokeObjectURL(previewObjectUrl.current)
    }
    previewObjectUrl.current = url
    setLocalPreview(url)
  }

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) {
      return
    }

    if (!acceptedImageTypes.has(file.type)) {
      setError('Choose a JPEG, PNG, or WebP image.')
      return
    }
    if (file.size === 0 || file.size > maxImageSize) {
      setError('Choose an image up to 8 MB in size.')
      return
    }

    setError(null)
    setPreview(URL.createObjectURL(file))
    setUploading(true)
    onUploadingChange(true)
    try {
      const uploadedUrl = await uploadProductImage(file)
      setPreview(null)
      onImageChange(uploadedUrl)
    } catch (uploadError: unknown) {
      setPreview(null)
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : 'Unable to upload the image.',
      )
    } finally {
      setUploading(false)
      onUploadingChange(false)
    }
  }

  function removeImage() {
    setPreview(null)
    setError(null)
    onImageChange(null)
  }

  const displayedImage = localPreview ?? imageUrl

  return (
    <div className="max-w-md space-y-3">
      {displayedImage ? (
        <ProductImage
          src={displayedImage}
          alt="Saree preview"
          className="aspect-square w-full rounded-lg object-cover"
        />
      ) : (
        <div className="flex aspect-square w-full items-center justify-center rounded-lg border-2 border-dashed border-[var(--line)] bg-[var(--ivory)] p-6 text-center text-sm text-[var(--gold)]">
          Select a photo to preview it here.
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="primary"
          onClick={() => fileInput.current?.click()}
          disabled={disabled || uploading}
        >
          {imageUrl ? 'Change' : 'Choose photo'}
        </Button>
        {imageUrl && (
          <Button
            type="button"
            variant="text"
            onClick={removeImage}
            disabled={disabled || uploading}
          >
            Remove
          </Button>
        )}
      </div>

      <input
        ref={fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(event) => void handleFileChange(event)}
        disabled={disabled || uploading}
        aria-label="Choose a product photo"
      />

      {uploading && (
        <p className="text-sm text-[var(--gold)]" role="status">
          Uploading photo...
        </p>
      )}
      {error && (
        <p className="text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      <p className="text-xs text-[var(--gold)]">
        JPEG, PNG, or WebP. Maximum size: 8 MB.
      </p>
    </div>
  )
}
