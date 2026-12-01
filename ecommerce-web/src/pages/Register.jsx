import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getError } from '../lib/utils'
import { Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import Logo  from '../components/Logo'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSubmitting(true)
    try {
      await register(form.name, form.email, form.password)
      toast.success('Account created')
      navigate('/')
    } catch (err) {
      setErrors(err.response?.data?.errors ?? { form: [getError(err, 'Registration failed')] })
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-2xl bg-surface p-6 ring-1 ring-white/5 sm:p-8">
      <div className='flex flex-col items-center text-center'>
        <Logo stacked />
      <h1 className="mt-6 text-2xl font-semibold tracking-tight">Create account</h1>
      <p className="mt-1 text-sm text-muted">It takes a few seconds.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium">
            Name
          </label>
          <input
            id="name"
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            className="input"
          />
          {errors.name && <p className="mt-1.5 text-sm text-danger">{errors.name[0]}</p>}
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            className="input"
          />
          {errors.email && <p className="mt-1.5 text-sm text-danger">{errors.email[0]}</p>}
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={handleChange}
              required
              minLength={8}
              className="input pr-16"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 px-3.5 text-muted transition-colors hover:text-ink"
            >
              {showPassword ? (
                <EyeOff size={18} strokeWidth={1.75} />
              ) : (
                <Eye size={18} strokeWidth={1.75} />
              )}
            </button>
          </div>
          {errors.password ? (
            <p className="mt-1.5 text-sm text-danger">{errors.password[0]}</p>
          ) : (
            <p className="mt-1.5 text-xs text-muted">At least 8 characters.</p>
          )}
        </div>

        {errors.form && <p className="text-sm text-danger">{errors.form[0]}</p>}

        <button disabled={submitting} className="btn w-full py-3">
          {submitting ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already registered?{' '}
        <Link to="/login" className="text-ink underline">
          Login
        </Link>
      </p>
    </div>
  )
}