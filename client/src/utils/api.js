import axios from 'axios'

// Base URL — in dev this is proxied to http://localhost:5000 by Vite
const API = axios.create({
  baseURL: '/api',
})

// Attach token to every request automatically
API.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`
  }
  return config
})

// Handle 401 globally (token expired)
API.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ==============================
// AUTH
// ==============================
export const registerUser = (data) => API.post('/auth/register', data)
export const loginUser    = (data) => API.post('/auth/login', data)
export const getProfile   = ()     => API.get('/auth/profile')
export const updateProfile= (data) => API.put('/auth/profile', data)

// ==============================
// PRODUCTS
// ==============================
export const getProducts    = (params) => API.get('/products', { params })
export const getProductById = (id)     => API.get(`/products/${id}`)
export const createProduct  = (data)   => API.post('/products', data)
export const updateProduct  = (id, data) => API.put(`/products/${id}`, data)
export const deleteProduct  = (id)     => API.delete(`/products/${id}`)
export const createReview   = (id, data) => API.post(`/products/${id}/reviews`, data)

// ==============================
// CART
// ==============================
export const getCart        = ()       => API.get('/cart')
export const syncCart       = (items)  => API.post('/cart/sync', { items })

// ==============================
// ORDERS
// ==============================
export const createOrder    = (data)   => API.post('/orders', data)
export const getMyOrders    = ()       => API.get('/orders/mine')
export const getOrderById   = (id)     => API.get(`/orders/${id}`)

// ==============================
// PAYMENT
// ==============================
export const createRazorpayOrder = (amount) => API.post('/payment/razorpay', { amount })
export const verifyPayment       = (data)   => API.post('/payment/verify', data)

// ==============================
// AI FEATURES
// ==============================
export const getAIStyleAdvice    = (data)   => API.post('/ai/style', data)
export const getAISizeRecommend  = (data)   => API.post('/ai/size', data)
export const getAISearch         = (query)  => API.post('/ai/search', { query })

// ==============================
// ADMIN
// ==============================
export const getAdminProducts = (params) => API.get('/admin/products', { params })
export const getAdminOrders   = (params) => API.get('/admin/orders', { params })
export const getAdminUsers    = ()       => API.get('/admin/users')
export const updateOrderStatus= (id, status) => API.put(`/admin/orders/${id}`, { status })
export const getDashboardStats= ()       => API.get('/admin/stats')

export default API

// Additional helpers
export const getAllUsers       = ()    => API.get('/admin/users')
export const toggleUserStatus = (id)  => API.put(`/admin/users/${id}`)
export const toggleWishlist   = (id)  => API.put(`/products/${id}/wishlist`)
