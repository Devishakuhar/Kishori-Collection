import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useProduct, useAddReview } from '../hooks/useShop'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { formatPrice, getDiscountPercent, formatDate } from '../utils/helpers'
import StarRating from '../components/common/StarRating'
import ProductGrid from '../components/product/ProductGrid'
import { useProducts } from '../hooks/useShop'
import { FiShoppingBag, FiHeart, FiTruck, FiRefreshCw, FiChevronLeft } from 'react-icons/fi'
import toast from 'react-hot-toast'

const ProductPage = () => {
  const { id }          = useParams()
  const { data: product, isLoading } = useProduct(id)
  const { addToCart, isInCart } = useCart()
  const { user }        = useAuth()

  const [selectedSize,  setSelectedSize]  = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [mainImg,       setMainImg]       = useState(0)
  const [qty,           setQty]           = useState(1)
  const [reviewRating,  setReviewRating]  = useState(5)
  const [reviewComment, setReviewComment] = useState('')
  const [showReviewForm, setShowReviewForm] = useState(false)

  const addReviewMutation = useAddReview(id)

  const { data: related } = useProducts({
    category:    product?.category,
    limit:       4,
    exclude:     id,
  })

  if (isLoading) return (
    <div className="container-custom section-padding">
      <div className="grid md:grid-cols-2 gap-10 animate-pulse">
        <div className="space-y-3">
          <div className="bg-gray-200 aspect-[3/4] rounded-2xl" />
          <div className="flex gap-2">
            {[1,2,3].map(i => <div key={i} className="bg-gray-200 w-20 h-24 rounded-lg" />)}
          </div>
        </div>
        <div className="space-y-4">
          {[1,2,3,4,5].map(i => <div key={i} className="bg-gray-200 h-6 rounded" style={{ width: `${[80,60,40,90,50][i-1]}%` }} />)}
        </div>
      </div>
    </div>
  )

  if (!product) return (
    <div className="container-custom section-padding text-center">
      <p className="text-gray-500 text-xl">Product not found</p>
      <Link to="/shop" className="btn-primary mt-4 inline-block">Back to Shop</Link>
    </div>
  )

  const price    = product.discountPrice || product.price
  const discount = getDiscountPercent(product.price, product.discountPrice)

  const handleAddToCart = () => {
    if (!selectedSize) return toast.error('Please select a size')
    addToCart(product, qty, selectedSize, selectedColor)
  }

  const handleReviewSubmit = (e) => {
    e.preventDefault()
    if (!reviewComment.trim()) return toast.error('Please write a comment')
    addReviewMutation.mutate({ rating: reviewRating, comment: reviewComment }, {
      onSuccess: () => { setReviewComment(''); setShowReviewForm(false) }
    })
  }

  return (
    <div className="container-custom section-padding">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link to="/" className="hover:text-primary-600">Home</Link>
        <span>/</span>
        <Link to="/shop" className="hover:text-primary-600">Shop</Link>
        <span>/</span>
        <Link to={`/shop/${product.category}`} className="hover:text-primary-600 capitalize">{product.category}</Link>
        <span>/</span>
        <span className="text-dark truncate max-w-xs">{product.name}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        {/* ── IMAGES ── */}
        <div className="space-y-3">
          <div className="aspect-[3/4] rounded-2xl overflow-hidden bg-gray-50">
            <img
              src={product.images?.[mainImg] || 'https://via.placeholder.com/500x600'}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setMainImg(i)}
                  className={`flex-shrink-0 w-20 h-24 rounded-lg overflow-hidden border-2 transition ${
                    mainImg === i ? 'border-primary-600' : 'border-transparent'
                  }`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ── DETAILS ── */}
        <div>
          <p className="text-xs text-gray-400 uppercase tracking-widest mb-2 capitalize">
            {product.category} · {product.subCategory}
          </p>
          <h1 className="text-2xl md:text-3xl font-display font-semibold text-dark mb-3 leading-snug">
            {product.name}
          </h1>

          {/* Rating */}
          {product.numReviews > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <StarRating rating={product.rating} />
              <span className="text-sm text-gray-500">({product.numReviews} reviews)</span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl font-bold text-dark">{formatPrice(price)}</span>
            {discount > 0 && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatPrice(product.price)}</span>
                <span className="badge bg-green-100 text-green-700 text-sm">{discount}% OFF</span>
              </>
            )}
          </div>

          {/* Description */}
          <p className="text-gray-600 text-sm leading-relaxed mb-6">{product.description}</p>

          {/* Details chips */}
          <div className="flex flex-wrap gap-2 mb-6">
            {product.fabric   && <span className="badge bg-gray-100 text-gray-600">🧵 {product.fabric}</span>}
            {product.occasion && <span className="badge bg-gray-100 text-gray-600">✨ {product.occasion}</span>}
          </div>

          {/* Color picker */}
          {product.colors?.length > 0 && (
            <div className="mb-5">
              <p className="text-sm font-semibold text-dark mb-2">
                Color {selectedColor && <span className="font-normal text-gray-500">— {selectedColor}</span>}
              </p>
              <div className="flex gap-2">
                {product.colors.map(c => (
                  <button key={c.name} onClick={() => setSelectedColor(c.name)}
                    title={c.name}
                    className={`w-8 h-8 rounded-full border-2 transition ${
                      selectedColor === c.name ? 'border-dark scale-110' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex || '#ccc' }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size picker */}
          {product.sizes?.length > 0 && (
            <div className="mb-6">
              <p className="text-sm font-semibold text-dark mb-2">
                Size {selectedSize && <span className="font-normal text-gray-500">— {selectedSize}</span>}
              </p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map(s => (
                  <button key={s} onClick={() => setSelectedSize(s)}
                    className={`w-12 h-12 rounded-xl border-2 text-sm font-medium transition ${
                      selectedSize === s
                        ? 'border-primary-600 bg-primary-50 text-primary-600'
                        : 'border-gray-200 text-gray-600 hover:border-gray-400'
                    }`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-3 mb-6">
            <p className="text-sm font-semibold text-dark">Qty</p>
            <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
              <button onClick={() => setQty(q => Math.max(1, q - 1))}
                className="px-4 py-2.5 hover:bg-gray-50 text-gray-600 text-lg">−</button>
              <span className="px-4 py-2.5 font-medium min-w-[3rem] text-center">{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                className="px-4 py-2.5 hover:bg-gray-50 text-gray-600 text-lg">+</button>
            </div>
            <span className="text-xs text-gray-400">{product.stock} in stock</span>
          </div>

          {/* CTA */}
          <div className="flex gap-3">
            <button onClick={handleAddToCart} disabled={product.stock === 0}
              className="flex-1 btn-primary py-3.5 flex items-center justify-center gap-2 text-base">
              <FiShoppingBag size={18} />
              {product.stock === 0 ? 'Out of Stock' : isInCart(product._id) ? 'Add More' : 'Add to Cart'}
            </button>
            <button className="btn-outline px-4 py-3.5"><FiHeart size={18} /></button>
          </div>

          {/* Perks */}
          <div className="mt-6 pt-6 border-t border-gray-100 space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <FiTruck size={15} className="text-green-500" />
              <span>Free delivery on orders above ₹499</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <FiRefreshCw size={15} className="text-blue-500" />
              <span>Easy 7-day returns</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── REVIEWS ── */}
      <div className="mt-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-display font-semibold">
            Reviews <span className="text-gray-400 text-lg font-normal">({product.numReviews})</span>
          </h2>
          {user && !showReviewForm && (
            <button onClick={() => setShowReviewForm(true)} className="btn-outline text-sm py-2 px-4">
              Write a Review
            </button>
          )}
        </div>

        {/* Review form */}
        {showReviewForm && (
          <form onSubmit={handleReviewSubmit} className="bg-gray-50 rounded-2xl p-6 mb-8">
            <h3 className="font-semibold mb-4">Your Review</h3>
            <div className="mb-4">
              <p className="text-sm text-gray-600 mb-2">Rating</p>
              <div className="flex gap-1">
                {[1,2,3,4,5].map(n => (
                  <button type="button" key={n} onClick={() => setReviewRating(n)}>
                    <span className={`text-2xl ${n <= reviewRating ? 'text-amber-400' : 'text-gray-300'}`}>★</span>
                  </button>
                ))}
              </div>
            </div>
            <textarea
              value={reviewComment}
              onChange={e => setReviewComment(e.target.value)}
              placeholder="Share your experience..."
              rows={3}
              className="input-field mb-4 resize-none"
            />
            <div className="flex gap-3">
              <button type="submit" disabled={addReviewMutation.isLoading} className="btn-primary py-2 px-6">
                {addReviewMutation.isLoading ? 'Submitting...' : 'Submit Review'}
              </button>
              <button type="button" onClick={() => setShowReviewForm(false)} className="btn-outline py-2 px-6">
                Cancel
              </button>
            </div>
          </form>
        )}

        {/* Review list */}
        {product.reviews?.length === 0 ? (
          <p className="text-gray-400 text-center py-10">No reviews yet. Be the first to review!</p>
        ) : (
          <div className="space-y-6">
            {product.reviews?.map(r => (
              <div key={r._id} className="border-b border-gray-100 pb-6 last:border-0">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 bg-primary-100 text-primary-700 rounded-full flex items-center justify-center font-semibold text-sm">
                      {r.name?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-dark">{r.name}</p>
                      <p className="text-xs text-gray-400">{formatDate(r.createdAt)}</p>
                    </div>
                  </div>
                  <StarRating rating={r.rating} size={14} />
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">{r.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── RELATED ── */}
      {related?.products?.length > 0 && (
        <div className="mt-16">
          <h2 className="text-2xl font-display font-semibold mb-8">You May Also Like</h2>
          <ProductGrid products={related.products.filter(p => p._id !== id).slice(0, 4)} />
        </div>
      )}
    </div>
  )
}

export default ProductPage
