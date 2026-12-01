import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import Logo from '../components/Logo'
import { useAuth } from '../context/AuthContext'
import { getError } from '../lib/utils'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setSubmitting(true)
    try {
      const loggedIn = await login(form.email, form.password)
      toast.success(`Welcome back, ${loggedIn.name}`)

      const isAdmin = loggedIn.role === 'admin'
      const from = location.state?.from 
      const allowedFrom = from && (isAdmin || !from.startsWith('/admin'))
      navigate(allowedFrom ? from : isAdmin ? '/admin' : '/')
    } catch (err) {
      setErrors(err.response?.data?.errors ?? { form: [getError(err, 'Login failed')] })
      setSubmitting(false)
    }
  }

  return (
    <div className="rounded-2xl bg-surface p-6 ring-1 ring-white/5 sm:p-8">
      <div className="flex flex-col items-center text-center">
        <Logo stacked />
        <h1 className="mt-6 text-2xl font-semibold tracking-tight">Welcome back</h1>
        <p className="mt-1 text-sm text-muted">Sign in to your account to continue.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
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
              autoComplete="current-password"
              value={form.password}
              onChange={handleChange}
              required
              className="input pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute inset-y-0 right-0 px-3.5 text-muted transition-colors hover:text-ink"
            >
              {showPassword ? (
                <EyeOff size={18} strokeWidth={1.75} />
              ) : (
                <Eye size={18} strokeWidth={1.75} />
              )}
            </button>
          </div>
          {errors.password && <p className="mt-1.5 text-sm text-danger">{errors.password[0]}</p>}
        </div>

        {errors.form && <p className="text-sm text-danger">{errors.form[0]}</p>}

        <button disabled={submitting} className="btn w-full py-3">
          {submitting ? 'Signing in...' : 'Login'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        No account yet?{' '}
        <Link to="/register" className="text-ink underline">
          Register
        </Link>
      </p>
    </div>
  )
}