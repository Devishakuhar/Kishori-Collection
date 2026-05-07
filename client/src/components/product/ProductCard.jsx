import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import { formatPrice, getDiscountPercent } from '../../utils/helpers'
import { FiHeart, FiShoppingBag, FiStar } from 'react-icons/fi'

const ProductCard = ({ product }) => {
  const { addToCart, isInCart } = useCart()
  const discount = getDiscountPercent(product.price, product.discountPrice)
  const price    = product.discountPrice || product.price
  const inCart   = isInCart(product._id)

  const handleQuickAdd = (e) => {
    e.preventDefault()
    // Add with first available size
    const size = product.sizes?.[0] || 'M'
    addToCart(product, 1, size, product.colors?.[0]?.name || '')
  }

  return (
    <Link to={`/product/${product._id}`} className="product-card block group">
      {/* Image */}
      <div className="relative overflow-hidden bg-gray-50 aspect-[3/4]">
        <img
          src={product.images?.[0] || 'https://via.placeholder.com/300x400?text=No+Image'}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {discount > 0 && (
            <span className="badge bg-primary-600 text-white">{discount}% OFF</span>
          )}
          {product.stock === 0 && (
            <span className="badge bg-gray-800 text-white">Out of Stock</span>
          )}
          {product.isFeatured && (
            <span className="badge bg-amber-400 text-amber-900">Featured</span>
          )}
        </div>

        {/* Hover actions */}
        <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            onClick={handleQuickAdd}
            disabled={product.stock === 0 || inCart}
            className="w-full btn-dark text-sm py-2 flex items-center justify-center gap-2"
          >
            <FiShoppingBag size={15} />
            {inCart ? 'In Cart' : 'Quick Add'}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-xs text-gray-400 uppercase tracking-wide mb-1">{product.subCategory}</p>
        <h3 className="text-sm font-medium text-dark leading-snug mb-2 line-clamp-2">{product.name}</h3>

        {/* Rating */}
        {product.numReviews > 0 && (
          <div className="flex items-center gap-1 mb-2">
            <FiStar size={12} className="text-amber-400 fill-amber-400" />
            <span className="text-xs text-gray-500">{product.rating} ({product.numReviews})</span>
          </div>
        )}

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="font-semibold text-dark">{formatPrice(price)}</span>
          {discount > 0 && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
          )}
        </div>

        {/* Sizes preview */}
        {product.sizes?.length > 0 && (
          <div className="flex gap-1 mt-2 flex-wrap">
            {product.sizes.slice(0, 4).map(s => (
              <span key={s} className="text-xs border border-gray-200 rounded px-1.5 py-0.5 text-gray-500">{s}</span>
            ))}
            {product.sizes.length > 4 && <span className="text-xs text-gray-400">+{product.sizes.length - 4}</span>}
          </div>
        )}
      </div>
    </Link>
  )
}

export default ProductCard
