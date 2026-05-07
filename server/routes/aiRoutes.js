const router  = require('express').Router()
const { protect, admin } = require('../middleware/authMiddleware')
const { styleAssistant, sizeRecommender, smartSearch, generateProductDescription } = require('../controllers/aiController')

router.post('/style',                protect,       styleAssistant)
router.post('/size',                                sizeRecommender)   // public
router.post('/search',                             smartSearch)        // public
router.post('/generate-description', protect, admin, generateProductDescription)

module.exports = router
