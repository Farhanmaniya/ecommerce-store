import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { formatPrice, getError } from '../lib/utils'

function Field({ label, name, value, onChange, error, as = 'input', ...rest }) {
  const Tag = as

  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <Tag
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        required
        className="input"
        {...rest}
      />
      {error && <p className="mt-1.5 text-sm text-danger">{error[0]}</p>}
    </div>
  )
}

export default function Checkout() {
  const { user } = useAuth()
  const { items, total, loaded, refreshCart } = useCart()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    shipping_name: user?.name ?? '',
    phone: '',
    address: '',
    city: '',
    pincode: '',
  })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSubmitting(true)
    try {
      const res = await api.post('/orders', form)
      navigate(`/orders/${res.data.id}`, { state: { placed: true } })
      refreshCart()
    } catch (err) {
      setErrors(err.response?.data?.errors ?? { form: [getError(err)] })
      setSubmitting(false)
    }
  }

  if (!loaded) return <p className="text-muted">Loading...</p>

  if (items.length === 0) {
    return (
      <div>
        <h1 className="text-4xl font-semibold tracking-tight">Checkout</h1>
        <p className="mt-4 text-muted">Your cart is empty.</p>
        <Link to="/" className="btn mt-6">
          Browse the shop
        </Link>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-4xl font-semibold tracking-tight">Checkout</h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl bg-surface p-6 ring-1 ring-white/5"
        >
          <h2 className="text-lg font-semibold">Shipping details</h2>

          <Field
            label="Full name"
            name="shipping_name"
            value={form.shipping_name}
            onChange={handleChange}
            error={errors.shipping_name}
          />
          <Field
            label="Phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            error={errors.phone}
          />
          <Field
            label="Address"
            name="address"
            as="textarea"
            rows={3}
            value={form.address}
            onChange={handleChange}
            error={errors.address}
          />

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="City"
              name="city"
              value={form.city}
              onChange={handleChange}
              error={errors.city}
            />
            <Field
              label="Pincode"
              name="pincode"
              inputMode="numeric"
              maxLength={6}
              value={form.pincode}
              onChange={handleChange}
              error={errors.pincode}
            />
          </div>

          {errors.cart && <p className="text-sm text-danger">{errors.cart[0]}</p>}
          {errors.form && <p className="text-sm text-danger">{errors.form[0]}</p>}

          <button disabled={submitting} className="btn w-full py-3">
            {submitting ? 'Placing order...' : 'Place order'}
          </button>
        </form>

        <aside className="h-fit rounded-2xl bg-surface p-6 ring-1 ring-white/5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">Order summary</h2>

          <ul className="mt-5 space-y-3 text-sm">
            {items.map((item) => (
              <li key={item.id} className="flex justify-between gap-4">
                <div>
                  <p>{item.variant.product.name}</p>
                  <p className="text-muted">
                    {item.variant.size} / {item.variant.color} x {item.quantity}
                  </p>
                </div>
                <p>{formatPrice(item.variant.product.price * item.quantity)}</p>
              </li>
            ))}
          </ul>

          <div className="mt-5 flex justify-between border-t border-white/10 pt-4 text-base font-medium">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          <p className="mt-3 text-xs text-muted">Payment: cash on delivery.</p>
        </aside>
      </div>
    </div>
  )
}