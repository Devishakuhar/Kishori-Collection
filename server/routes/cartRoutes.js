const router  = require('express').Router()
const { protect } = require('../middleware/authMiddleware')
const {
  getCart, syncCart, addToCart, removeFromCart, clearCart,
} = require('../controllers/cartController')

router.get('/',                    protect, getCart)
router.post('/sync',               protect, syncCart)
router.post('/add',                protect, addToCart)
router.delete('/:productId',       protect, removeFromCart)
router.delete('/',                 protect, clearCart)

module.exports = router
