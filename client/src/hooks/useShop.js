import { useQuery, useMutation, useQueryClient } from 'react-query'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import * as api from '../utils/api'

// ── Products ──────────────────────────────────────────
export const useProducts = (params) =>
  useQuery(['products', params], () => api.getProducts(params).then(r => r.data), {
    keepPreviousData: true,
  })

export const useProduct = (id) =>
  useQuery(['product', id], () => api.getProductById(id).then(r => r.data), {
    enabled: !!id,
  })

export const useFeaturedProducts = () =>
  useQuery('featured', () => api.getProducts({ isFeatured: true, limit: 8 }).then(r => r.data))

// ── Orders ────────────────────────────────────────────
export const useMyOrders = () =>
  useQuery('myOrders', () => api.getMyOrders().then(r => r.data))

export const useOrder = (id) =>
  useQuery(['order', id], () => api.getOrderById(id).then(r => r.data), {
    enabled: !!id,
  })

// ── Reviews ───────────────────────────────────────────
export const useAddReview = (productId) => {
  const qc = useQueryClient()
  return useMutation(
    (data) => api.createReview(productId, data),
    {
      onSuccess: () => {
        toast.success('Review submitted!')
        qc.invalidateQueries(['product', productId])
      },
      onError: (err) => toast.error(err.response?.data?.message || 'Failed to submit review'),
    }
  )
}

// ── Wishlist ──────────────────────────────────────────
export const useWishlist = () => {
  const qc = useQueryClient()
  return useMutation(
    (productId) => api.toggleWishlist(productId),
    {
      onSuccess: (res) => {
        toast.success(res.data.wishlisted ? 'Added to wishlist ♥' : 'Removed from wishlist')
        qc.invalidateQueries('profile')
      },
    }
  )
}

// ── Admin ─────────────────────────────────────────────
export const useAdminStats   = () => useQuery('adminStats',   () => api.getDashboardStats().then(r => r.data))
export const useAdminOrders  = (p) => useQuery(['adminOrders', p],  () => api.getAdminOrders(p).then(r => r.data))
export const useAdminProducts= (p) => useQuery(['adminProducts', p],() => api.getAdminProducts(p).then(r => r.data))
