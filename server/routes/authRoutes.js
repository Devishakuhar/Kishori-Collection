const router  = require('express').Router()
const { protect } = require('../middleware/authMiddleware')
const {
  register, login, getProfile, updateProfile, addAddress, deleteAddress
} = require('../controllers/authController')

router.post('/register',              register)
router.post('/login',                 login)
router.get('/profile',   protect,     getProfile)
router.put('/profile',   protect,     updateProfile)
router.post('/address',  protect,     addAddress)
router.delete('/address/:addressId', protect, deleteAddress)

module.exports = router
