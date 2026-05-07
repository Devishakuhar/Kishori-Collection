const Product = require('../models/Product')

// @desc   Get all products with filters, search, pagination
// @route  GET /api/products
// @access Public
const getProducts = async (req, res) => {
  const {
    keyword, category, subCategory, minPrice, maxPrice,
    size, color, occasion, fabric, sort,
    page = 1, limit = 12,
  } = req.query

  const filter = { isActive: true }

  // Text search
  if (keyword) filter.$text = { $search: keyword }

  // Filters
  if (category)    filter.category    = category.toLowerCase()
  if (subCategory) filter.subCategory = subCategory.toLowerCase()
  if (occasion)    filter.occasion    = { $regex: occasion, $options: 'i' }
  if (fabric)      filter.fabric      = { $regex: fabric, $options: 'i' }
  if (size)        filter.sizes       = { $in: [size] }
  if (color)       filter['colors.name'] = { $regex: color, $options: 'i' }

  // Price range
  if (minPrice || maxPrice) {
    filter.price = {}
    if (minPrice) filter.price.$gte = Number(minPrice)
    if (maxPrice) filter.price.$lte = Number(maxPrice)
  }

  // Sorting
  let sortOption = { createdAt: -1 } // default: newest
  if (sort === 'price-asc')    sortOption = { price: 1 }
  if (sort === 'price-desc')   sortOption = { price: -1 }
  if (sort === 'rating')       sortOption = { rating: -1 }
  if (sort === 'popular')      sortOption = { sold: -1 }
  if (sort === 'newest')       sortOption = { createdAt: -1 }

  const skip  = (Number(page) - 1) * Number(limit)
  const total = await Product.countDocuments(filter)
  const products = await Product.find(filter)
    .sort(sortOption)
    .skip(skip)
    .limit(Number(limit))
    .select('-reviews') // don't send reviews in listing

  res.json({
    products,
    page:       Number(page),
    pages:      Math.ceil(total / Number(limit)),
    total,
  })
}

// @desc   Get single product
// @route  GET /api/products/:id
// @access Public
const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('reviews.user', 'name avatar')
  if (!product || !product.isActive)
    return res.status(404).json({ message: 'Product not found' })
  res.json(product)
}

// @desc   Get featured products
// @route  GET /api/products/featured
// @access Public
const getFeaturedProducts = async (req, res) => {
  const products = await Product.find({ isFeatured: true, isActive: true })
    .limit(8).select('-reviews')
  res.json(products)
}

// @desc   Create product (Admin)
// @route  POST /api/products
// @access Private/Admin
const createProduct = async (req, res) => {
  const product = await Product.create(req.body)
  res.status(201).json(product)
}

// @desc   Update product (Admin)
// @route  PUT /api/products/:id
// @access Private/Admin
const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) return res.status(404).json({ message: 'Product not found' })

  Object.assign(product, req.body)
  const updated = await product.save()
  res.json(updated)
}

// @desc   Delete product (Admin — soft delete)
// @route  DELETE /api/products/:id
// @access Private/Admin
const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id)
  if (!product) return res.status(404).json({ message: 'Product not found' })
  product.isActive = false
  await product.save()
  res.json({ message: 'Product removed' })
}

// @desc   Add review
// @route  POST /api/products/:id/reviews
// @access Private
const addReview = async (req, res) => {
  const { rating, comment } = req.body
  const product = await Product.findById(req.params.id)

  if (!product) return res.status(404).json({ message: 'Product not found' })

  // Check if user already reviewed
  const alreadyReviewed = product.reviews.find(
    r => r.user.toString() === req.user._id.toString()
  )
  if (alreadyReviewed)
    return res.status(400).json({ message: 'You already reviewed this product' })

  product.reviews.push({
    user:    req.user._id,
    name:    req.user.name,
    rating:  Number(rating),
    comment,
  })

  product.calcRating()
  await product.save()
  res.status(201).json({ message: 'Review added' })
}

// @desc   Wishlist toggle
// @route  PUT /api/products/:id/wishlist
// @access Private
const toggleWishlist = async (req, res) => {
  const User    = require('../models/User')
  const user    = await User.findById(req.user._id)
  const prodId  = req.params.id
  const idx     = user.wishlist.indexOf(prodId)

  if (idx === -1) {
    user.wishlist.push(prodId)
    await user.save()
    return res.json({ message: 'Added to wishlist', wishlisted: true })
  } else {
    user.wishlist.splice(idx, 1)
    await user.save()
    return res.json({ message: 'Removed from wishlist', wishlisted: false })
  }
}

module.exports = {
  getProducts, getProductById, getFeaturedProducts,
  createProduct, updateProduct, deleteProduct,
  addReview, toggleWishlist,
}
