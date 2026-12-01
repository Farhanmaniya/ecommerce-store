/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import api from '../api'
import { useAuth } from './AuthContext'

const CartContext = createContext(null)

export function CartProvider({ children }) {
  const { user } = useAuth()
  const [cart, setCart] = useState({ userId: null, items: [], total: 0 })

  // The cart is tagged with the user who fetched it, so another user never sees stale items.
  const mine = Boolean(user) && cart.userId === user.id
  const items = mine ? cart.items : []
  const total = mine ? cart.total : 0
  const count = items.reduce((sum, item) => sum + item.quantity, 0)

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

  const refreshCart = useCallback(async () => {
    const res = await api.get('/cart')
    setCart({ userId: user.id, ...res.data })
  }, [user])

  const addToCart = async (variantId, quantity) => {
    await api.post('/cart', { variant_id: variantId, quantity })
    await refreshCart()
  }

  const updateQuantity = async (id, quantity) => {
    await api.put(`/cart/${id}`, { quantity })
    await refreshCart()
  }

  const removeItem = async (id) => {
    await api.delete(`/cart/${id}`)
    await refreshCart()
  }

  return (
    <CartContext.Provider
      value={{ items, total, count, loaded: mine, refreshCart, addToCart, updateQuantity, removeItem }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)