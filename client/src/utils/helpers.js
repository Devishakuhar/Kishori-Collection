// Format price in Indian Rupees
export const formatPrice = (price) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(price)

// Calculate discount percentage
export const getDiscountPercent = (original, discounted) =>
  Math.round(((original - discounted) / original) * 100)

// Truncate text
export const truncate = (text, len = 80) =>
  text?.length > len ? text.slice(0, len) + '…' : text

// Format date
export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

// Star rating array helper
export const getStars = (rating) =>
  Array.from({ length: 5 }, (_, i) => i < Math.round(rating))

// Get first image or placeholder
export const getImage = (images) =>
  images?.[0] || 'https://via.placeholder.com/400x500?text=No+Image'

// Order status color
export const statusColor = (status) => ({
  pending:    'bg-yellow-100 text-yellow-700',
  confirmed:  'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped:    'bg-indigo-100 text-indigo-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-700',
}[status] || 'bg-gray-100 text-gray-700')
