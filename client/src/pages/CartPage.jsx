import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import CartItem from '../components/cart/CartItem'
import { formatPrice } from '../utils/helpers'
import { FiShoppingBag, FiArrowRight, FiTrash2 } from 'react-icons/fi'

const CartPage = () => {
  const { cartItems, totalPrice, totalItems, clearCart } = useCart()
  const { user }    = useAuth()
  const navigate    = useNavigate()

  const shipping    = totalPrice >= 499 ? 0 : 60
  const tax         = Number((totalPrice * 0.05).toFixed(2))
  const grandTotal  = totalPrice + shipping + tax

  const handleCheckout = () => {
    if (!user) return navigate('/login', { state: { from: { pathname: '/checkout' } } })
    navigate('/checkout')
  }

  if (cartItems.length === 0) return (
    <div className="container-custom section-padding text-center py-24">
      <div className="text-7xl mb-6">🛍️</div>
      <h2 className="text-2xl font-display font-semibold text-dark mb-2">Your cart is empty</h2>
      <p className="text-gray-500 mb-8">Looks like you haven't added anything yet</p>
      <Link to="/shop" className="btn-primary px-8 py-3 inline-flex items-center gap-2">
        Start Shopping <FiArrowRight size={16} />
      </Link>
    </div>
  )

  return (
    <div className="container-custom section-padding">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-display font-semibold text-dark">
          Your Cart <span className="text-gray-400 text-xl font-normal">({totalItems} items)</span>
        </h1>
        <button onClick={clearCart}
          className="text-sm text-red-400 hover:text-red-600 flex items-center gap-1 transition">
          <FiTrash2 size={14} /> Clear Cart
        </button>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 p-4 md:p-6">
            {cartItems.map(item => <CartItem key={`${item._id}-${item.size}-${item.color}`} item={item} />)}
          </div>

          <Link to="/shop"
            className="inline-flex items-center gap-2 mt-4 text-sm text-primary-600 hover:gap-3 transition-all">
            ← Continue Shopping
          </Link>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-gray-100 p-6 sticky top-24">
            <h2 className="font-display font-semibold text-lg text-dark mb-5">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal ({totalItems} items)</span>
                <span className="font-medium">{formatPrice(totalPrice)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Shipping</span>
                {shipping === 0
                  ? <span className="text-green-600 font-medium">FREE</span>
                  : <span className="font-medium">{formatPrice(shipping)}</span>
                }
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">GST (5%)</span>
                <span className="font-medium">{formatPrice(tax)}</span>
              </div>

              {shipping > 0 && (
                <div className="text-xs text-primary-600 bg-primary-50 rounded-lg p-2.5">
                  Add {formatPrice(499 - totalPrice)} more for free shipping!
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 mt-4 pt-4">
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span>{formatPrice(grandTotal)}</span>
              </div>
              <p className="text-xs text-gray-400 mt-1">Inclusive of all taxes</p>
            </div>

            <button onClick={handleCheckout}
              className="btn-primary w-full py-3.5 mt-6 text-base flex items-center justify-center gap-2">
              Proceed to Checkout <FiArrowRight size={16} />
            </button>

            {!user && (
              <p className="text-xs text-center text-gray-400 mt-3">
                You'll be asked to login before checkout
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartPage
