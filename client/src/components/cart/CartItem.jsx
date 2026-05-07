import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { formatPrice } from '../../utils/helpers'
import { FiTrash2, FiMinus, FiPlus } from 'react-icons/fi'

const CartItem = ({ item }) => {
  const { updateQuantity, removeFromCart } = useCart()

  return (
    <div className="flex gap-4 py-4 border-b border-gray-100 last:border-0">
      {/* Image */}
      <Link to={`/product/${item._id}`} className="flex-shrink-0">
        <img
          src={item.images?.[0] || 'https://via.placeholder.com/80x100'}
          alt={item.name}
          className="w-20 h-24 object-cover rounded-lg bg-gray-50"
        />
      </Link>

      {/* Details */}
      <div className="flex-1 min-w-0">
        <Link to={`/product/${item._id}`} className="text-sm font-medium text-dark hover:text-primary-600 line-clamp-2">
          {item.name}
        </Link>
        <div className="flex gap-2 mt-1">
          <span className="text-xs text-gray-400">Size: {item.size}</span>
          {item.color && <span className="text-xs text-gray-400">· Color: {item.color}</span>}
        </div>

        <div className="flex items-center justify-between mt-3">
          {/* Qty controls */}
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
            <button
              onClick={() => updateQuantity(item._id, item.size, item.color, item.quantity - 1)}
              className="px-3 py-1.5 hover:bg-gray-50 text-gray-600 transition"
            >
              <FiMinus size={12} />
            </button>
            <span className="px-3 py-1.5 text-sm font-medium min-w-[2rem] text-center">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item._id, item.size, item.color, item.quantity + 1)}
              className="px-3 py-1.5 hover:bg-gray-50 text-gray-600 transition"
            >
              <FiPlus size={12} />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-semibold text-sm">{formatPrice(item.price * item.quantity)}</span>
            <button
              onClick={() => removeFromCart(item._id, item.size, item.color)}
              className="text-gray-400 hover:text-red-500 transition"
            >
              <FiTrash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartItem
