/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../api'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState({ userId: null, items: [], total: 0 })
  const [pendingCount, setPendingCount] = useState(0)

  // The cart is tagged with the user who fetched it, so another user never sees stale items.
  const mine = Boolean(user) && cart.userId === user.id
  const items = mine ? cart.items : []
  const total = mine ? cart.total : 0
  const count = items.reduce((sum, item) => sum + item.quantity, 0)
  const loading = (Boolean(user) && !mine) || pendingCount > 0

  useEffect(() => {
    if (!user) return
    let ignore = false
    api.get('/cart').then((res) => {
      if (!ignore) setCart({ userId: user.id, ...res.data })
    })
    return () => {
      ignore = true
    }
  }, [user])

  const withLoading = useCallback(async (fn) => {
    setPendingCount((c) => c + 1)
    try {
      return await fn()
    } finally {
      setPendingCount((c) => Math.max(0, c - 1))
    }
  }, [])

  const refreshCart = useCallback(
    () =>
      withLoading(async () => {
        const res = await api.get('/cart')
        setCart({ userId: user.id, ...res.data })
      }),
    [user, withLoading],
  )

  const addToCart = (variantId, quantity) =>
    withLoading(async () => {
      await api.post('/cart', { variant_id: variantId, quantity })
      await refreshCart()
    })

  const updateQuantity = (id, quantity) =>
    withLoading(async () => {
      await api.put(`/cart/${id}`, { quantity })
      await refreshCart()
    })

  const removeItem = (id) =>
    withLoading(async () => {
      await api.delete(`/cart/${id}`)
      await refreshCart()
    })

  return (
    <CartContext.Provider
      value={{ items, total, count, loaded: mine, loading, refreshCart, addToCart, updateQuantity, removeItem }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)