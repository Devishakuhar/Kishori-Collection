import { useQuery } from 'react-query'
import { Link } from 'react-router-dom'
import { getProfile } from '../utils/api'
import { useCart } from '../context/CartContext'
import { formatPrice, getDiscountPercent } from '../utils/helpers'
import { FiHeart, FiShoppingBag } from 'react-icons/fi'
import toast from 'react-hot-toast'

const WishlistPage = () => {
  const { data: user, isLoading } = useQuery('profile', () => getProfile().then(r => r.data))
  const { addToCart } = useCart()

  const handleAddToCart = (product) => {
    const size = product.sizes?.[0] || 'M'
    addToCart(product, 1, size, product.colors?.[0]?.name || '')
  }

  if (isLoading) return (
    <div className="container-custom section-padding">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-pulse">
        {[1,2,3,4].map(i => (
          <div key={i}>
            <div className="bg-gray-200 aspect-[3/4] rounded-xl mb-3" />
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
          </div>
        ))}
      </div>
    </div>
  )

  const wishlist = user?.wishlist || []

  return (
    <div className="container-custom section-padding">
      <h1 className="text-3xl font-display font-semibold text-dark mb-2">My Wishlist</h1>
      <p className="text-gray-500 mb-8">{wishlist.length} saved items</p>

      {wishlist.length === 0 ? (
        <div className="text-center py-20">
          <FiHeart size={48} className="text-gray-200 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-dark mb-2">Your wishlist is empty</h2>
          <p className="text-gray-500 mb-6">Save items you love by clicking the heart icon</p>
          <Link to="/shop" className="btn-primary px-8 py-3 inline-block">Explore Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.map(product => {
            const price    = product.discountPrice || product.price
            const discount = getDiscountPercent(product.price, product.discountPrice)
            return (
              <div key={product._id} className="group bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                <Link to={`/product/${product._id}`} className="block relative">
                  <div className="aspect-[3/4] overflow-hidden bg-gray-50">
                    <img
                      src={product.images?.[0] || 'https://via.placeholder.com/300x400'}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  {discount > 0 && (
                    <span className="absolute top-2 left-2 badge bg-primary-600 text-white text-xs">
                      {discount}% OFF
                    </span>
                  )}
                </Link>
                <div className="p-4">
                  <Link to={`/product/${product._id}`}>
                    <h3 className="text-sm font-medium text-dark line-clamp-2 hover:text-primary-600 transition-colors mb-2">
                      {product.name}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="font-semibold text-dark">{formatPrice(price)}</span>
                    {discount > 0 && (
                      <span className="text-xs text-gray-400 line-through">{formatPrice(product.price)}</span>
                    )}
                  </div>
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full btn-dark text-sm py-2 flex items-center justify-center gap-2"
                  >
                    <FiShoppingBag size={14} /> Add to Cart
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default WishlistPage
