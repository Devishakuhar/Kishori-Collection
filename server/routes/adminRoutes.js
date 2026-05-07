const router  = require('express').Router()
const { protect, admin } = require('../middleware/authMiddleware')
const { getDashboardStats, getAllUsers, toggleUserStatus, getAllProductsAdmin } = require('../controllers/adminController')
const { getAllOrders, updateOrderStatus } = require('../controllers/orderController')

// All admin routes require protect + admin middleware
router.use(protect, admin)

router.get('/stats',           getDashboardStats)
router.get('/users',           getAllUsers)
router.put('/users/:id',       toggleUserStatus)
router.get('/products',        getAllProductsAdmin)
router.get('/orders',          getAllOrders)
router.put('/orders/:id',      updateOrderStatus)

module.exports = router
