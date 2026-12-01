import { ArrowLeft, Plus, Trash2, Upload, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import api from '../../api'
import Field from '../../components/Field'
import { getError } from '../../lib/utils'

const emptyVariant = { size: '', color: '', stock: '' }

export default function AdminProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [categories, setCategories] = useState([])
  const [form, setForm] = useState({
    category_id: '',
    name: '',
    description: '',
    price: '',
    image_url: '',
    is_active: true,
  })
  const [variants, setVariants] = useState([{ ...emptyVariant }])
  const [loaded, setLoaded] = useState(!isEdit)
  const [errors, setErrors] = useState({})
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data))
  }, [])

  useEffect(() => {
    if (!id) return
    let ignore = false
    api
      .get(`/admin/products/${id}`)
      .then((res) => {
        if (ignore) return
        const p = res.data
        setForm({
          category_id: String(p.category_id),
          name: p.name,
          description: p.description ?? '',
          price: p.price,
          image_url: p.image_url ?? '',
          is_active: p.is_active,
        })
        setVariants(
          p.variants.map((v) => ({ size: v.size, color: v.color, stock: String(v.stock) })),
        )
        setLoaded(true)
      })
      .catch(() => {
        if (!ignore) navigate('/admin')
      })
    return () => {
      ignore = true
    }
  }, [id, navigate])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const updateVariant = (index, field, value) =>
    setVariants(variants.map((v, i) => (i === index ? { ...v, [field]: value } : v)))

  const addVariant = () => setVariants([...variants, { ...emptyVariant }])

  const removeVariant = (index) => setVariants(variants.filter((_, i) => i !== index))

  const handleUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)
    try {
      const data = new FormData()
      data.append('image', file)
      const res = await api.post('/admin/upload', data)
      setForm((f) => ({ ...f, image_url: res.data.url }))
      toast.success('Image uploaded')
    } catch (err) {
      toast.error(getError(err, 'Upload failed'))
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})

    const payload = {
      ...form,
      category_id: Number(form.category_id),
      price: Number(form.price),
      variants: variants.map((v) => ({
        size: v.size.trim(),
        color: v.color.trim(),
        stock: Number(v.stock),
      })),
    }

    const combos = payload.variants.map((v) => `${v.size.toLowerCase()}|${v.color.toLowerCase()}`)
    if (new Set(combos).size !== combos.length) {
      setErrors({ variants: ['Each size and color combination can only appear once.'] })
      return
    }

    setSaving(true)
    try {
      if (isEdit) await api.put(`/admin/products/${id}`, payload)
      else await api.post('/admin/products', payload)
      toast.success(isEdit ? 'Product updated' : 'Product created')
      navigate('/admin')
    } catch (err) {
      const fieldErrors = err.response?.data?.errors
      if (fieldErrors) {
        setErrors(fieldErrors)
        toast.error('Please fix the highlighted fields')
      } else {
        toast.error(getError(err, 'Could not save the product'))
      }
      setSaving(false)
    }
  }

  if (!loaded) return <p className="text-muted">Loading...</p>

  return (
    <div className="max-w-3xl">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft size={16} strokeWidth={1.75} />
        Back to products
      </Link>

      <h1 className="mt-6 text-4xl font-semibold tracking-tight">
        {isEdit ? 'Edit product' : 'Add product'}
      </h1>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <section className="space-y-5 rounded-2xl bg-surface p-6 ring-1 ring-white/5">
          <h2 className="text-lg font-semibold">Details</h2>

          <Field
            label="Name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            error={errors.name}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Category"
              name="category_id"
              as="select"
              value={form.category_id}
              onChange={handleChange}
              required
              error={errors.category_id}
            >
              <option value="">Select a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Field>

            <Field
              label="Price (INR)"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              required
              error={errors.price}
            />
          </div>

          <Field
            label="Description"
            name="description"
            as="textarea"
            rows={4}
            value={form.description}
            onChange={handleChange}
            error={errors.description}
          />

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="is_active"
              checked={form.is_active}
              onChange={handleChange}
              className="h-4 w-4 accent-accent"
            />
            Visible in the shop
          </label>
        </section>

        <section className="rounded-2xl bg-surface p-6 ring-1 ring-white/5">
          <h2 className="text-lg font-semibold">Image</h2>

          <div className="mt-4 flex items-center gap-5">
            <div className="aspect-[4/5] w-28 shrink-0 overflow-hidden rounded-lg bg-line">
              {form.image_url ? (
                <img src={form.image_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-xs text-muted">
                  No image
                </div>
              )}
            </div>

            <div className="space-y-3">
              <label className="btn-outline cursor-pointer">
                <Upload size={16} strokeWidth={1.75} />
                {uploading ? 'Uploading...' : 'Upload image'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
              {form.image_url && (
                <button
                  type="button"
                  onClick={() => setForm({ ...form, image_url: '' })}
                  className="flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-ink"
                >
                  <X size={14} strokeWidth={2} />
                  Remove image
                </button>
              )}
              <p className="text-xs text-muted">JPG or PNG, up to 3 MB.</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl bg-surface p-6 ring-1 ring-white/5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Variants</h2>
            <button type="button" onClick={addVariant} className="btn-outline py-1.5">
              <Plus size={16} strokeWidth={2} />
              Add variant
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {variants.map((v, i) => {
              const rowError =
                errors[`variants.${i}.size`] ??
                errors[`variants.${i}.color`] ??
                errors[`variants.${i}.stock`]

              return (
                <div key={i}>
                  <div className="grid grid-cols-[1fr_1fr_80px_auto] items-center gap-2">
                    <input
                      aria-label="Size"
                      placeholder="Size (M)"
                      value={v.size}
                      onChange={(e) => updateVariant(i, 'size', e.target.value)}
                      required
                      className="input"
                    />
                    <input
                      aria-label="Color"
                      placeholder="Color"
                      value={v.color}
                      onChange={(e) => updateVariant(i, 'color', e.target.value)}
                      required
                      className="input"
                    />
                    <input
                      aria-label="Stock"
                      type="number"
                      min="0"
                      placeholder="Stock"
                      value={v.stock}
                      onChange={(e) => updateVariant(i, 'stock', e.target.value)}
                      required
                      className="input"
                    />
                    <button
                      type="button"
                      onClick={() => removeVariant(i)}
                      disabled={variants.length === 1}
                      aria-label="Remove variant"
                      title="Remove variant"
                      className="rounded-lg p-2 text-muted transition-colors hover:bg-white/10 hover:text-danger disabled:opacity-30"
                    >
                      <Trash2 size={16} strokeWidth={1.75} />
                    </button>
                  </div>
                  {rowError && <p className="mt-1 text-sm text-danger">{rowError[0]}</p>}
                </div>
              )
            })}
          </div>

          {errors.variants && <p className="mt-3 text-sm text-danger">{errors.variants[0]}</p>}
        </section>

        <div className="flex gap-3">
          <button disabled={saving || uploading} className="btn px-6">
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create product'}
          </button>
          <Link to="/admin" className="btn-outline">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}