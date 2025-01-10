import { createContext, useContext, useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

const CartContext = createContext()

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within a CartProvider')
  }
  return context
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

  useEffect(() => {
    if (user) {
      fetchCart()
    } else {
      setCart([])
    }
  }, [user])

  const fetchCart = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('token')
      const res = await fetch(`${API_URL}/cart`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (res.ok) {
        const data = await res.json()
        setCart(data.items || [])
      }
    } catch (error) {
      console.error('Failed to fetch cart:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (productId, quantity = 1) => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API_URL}/cart/add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, quantity }),
      })

      if (res.ok) {
        await fetchCart()
        return { success: true }
      } else {
        const data = await res.json()
        throw new Error(data.message || 'Failed to add to cart')
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const updateQuantity = async (productId, quantity) => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API_URL}/cart/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ productId, quantity }),
      })

      if (res.ok) {
        await fetchCart()
        return { success: true }
      } else {
        const data = await res.json()
        throw new Error(data.message || 'Failed to update cart')
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const removeFromCart = async (productId) => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API_URL}/cart/remove/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (res.ok) {
        await fetchCart()
        return { success: true }
      } else {
        const data = await res.json()
        throw new Error(data.message || 'Failed to remove from cart')
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const clearCart = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`${API_URL}/cart/clear`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (res.ok) {
        setCart([])
        return { success: true }
      }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce(
    (sum, item) => sum + item.product?.price * item.quantity,
    0
  )

  const value = {
    cart,
    loading,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    itemCount,
    total,
    fetchCart,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
