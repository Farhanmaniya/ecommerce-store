const priceFormat = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

export const formatPrice = (value) => priceFormat.format(Number(value))

export const formatDate = (value) => dateFormat.format(new Date(value))

// Laravel sends validation errors as { errors: { field: ['message'] } }
export function getError(err, fallback = 'Something went wrong') {
  const errors = err.response?.data?.errors
  if (errors) return Object.values(errors)[0][0]
  return err.response?.data?.message ?? fallback
}