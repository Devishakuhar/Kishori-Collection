const router  = require('express').Router()
const { protect } = require('../middleware/authMiddleware')
const {
  createOrder, getMyOrders, getOrderById, markAsPaid, cancelOrder,
} = require('../controllers/orderController')

router.post('/',         protect, createOrder)
router.get('/mine',      protect, getMyOrders)
router.get('/:id',       protect, getOrderById)
router.put('/:id/pay',   protect, markAsPaid)
router.put('/:id/cancel',protect, cancelOrder)

module.exports = router
