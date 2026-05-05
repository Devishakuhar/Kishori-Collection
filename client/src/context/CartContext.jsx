import { createContext, useContext, useState, useEffect } from 'react'
import toast from 'react-hot-toast'

const CartContext = createContext(null)

export const CartProvider = ({ children }) => {
  // Load cart from localStorage on start
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('cart')
    return saved ? JSON.parse(saved) : []
  })

  // Save to localStorage whenever cart changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cartItems))
  }, [cartItems])

  // Add item to cart
  const addToCart = (product, quantity = 1, size, color) => {
    setCartItems(prev => {
      // Check if same product+size+color already in cart
      const exists = prev.find(
        item => item._id === product._id && item.size === size && item.color === color
      )
      if (exists) {
        toast.success('Quantity updated!')
        return prev.map(item =>
          item._id === product._id && item.size === size && item.color === color
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      toast.success('Added to cart!')
      return [...prev, { ...product, quantity, size, color }]
    })
  }

  // Remove item from cart
  const removeFromCart = (productId, size, color) => {
    setCartItems(prev =>
      prev.filter(
        item => !(item._id === productId && item.size === size && item.color === color)
      )
    )
    toast.success('Removed from cart')
  }

  // Update quantity
  const updateQuantity = (productId, size, color, quantity) => {
    if (quantity < 1) return removeFromCart(productId, size, color)
    setCartItems(prev =>
      prev.map(item =>
        item._id === productId && item.size === size && item.color === color
          ? { ...item, quantity }
          : item
      )
    )
  }

  // Clear entire cart
  const clearCart = () => {
    setCartItems([])
    localStorage.removeItem('cart')
  }

  // Calculated values
  const totalItems    = cartItems.reduce((acc, item) => acc + item.quantity, 0)
  const totalPrice    = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0)
  const isInCart      = (id) => cartItems.some(item => item._id === id)

  return (
    <CartContext.Provider value={{
      cartItems, addToCart, removeFromCart, updateQuantity, clearCart,
      totalItems, totalPrice, isInCart
    }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
