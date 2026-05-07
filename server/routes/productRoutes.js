const router  = require('express').Router()
const { protect, admin } = require('../middleware/authMiddleware')
const {
  getProducts, getProductById, getFeaturedProducts,
  createProduct, updateProduct, deleteProduct,
  addReview, toggleWishlist,
} = require('../controllers/productController')

router.get('/',              getProducts)
router.get('/featured',      getFeaturedProducts)
router.get('/:id',           getProductById)
router.post('/',             protect, admin, createProduct)
router.put('/:id',           protect, admin, updateProduct)
router.delete('/:id',        protect, admin, deleteProduct)
router.post('/:id/reviews',  protect, addReview)
router.put('/:id/wishlist',  protect, toggleWishlist)

module.exports = router
