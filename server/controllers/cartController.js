const Cart = require('../models/Cart')

// @desc   Get user's cart
// @route  GET /api/cart
// @access Private
const getCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
    .populate('items.product', 'name images price stock isActive')
  res.json(cart || { items: [], totalPrice: 0, totalItems: 0 })
}

// @desc   Sync cart (merge localStorage cart → DB on login)
// @route  POST /api/cart/sync
// @access Private
const syncCart = async (req, res) => {
  const { items } = req.body // items from localStorage

  let cart = await Cart.findOne({ user: req.user._id })

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] })
  }

  // Merge: for each local item, add to DB cart if not already there
  for (const localItem of items) {
    const exists = cart.items.find(
      dbItem =>
        dbItem.product.toString() === localItem._id &&
        dbItem.size  === localItem.size &&
        dbItem.color === localItem.color
    )
    if (exists) {
      exists.quantity += localItem.quantity
    } else {
      cart.items.push({
        product:  localItem._id,
        name:     localItem.name,
        image:    localItem.images?.[0] || '',
        price:    localItem.price,
        size:     localItem.size,
        color:    localItem.color || '',
        quantity: localItem.quantity,
      })
    }
  }

  await cart.save()
  res.json(cart)
}

// @desc   Add item to cart
// @route  POST /api/cart/add
// @access Private
const addToCart = async (req, res) => {
  const { productId, name, image, price, size, color, quantity = 1 } = req.body

  let cart = await Cart.findOne({ user: req.user._id })
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] })

  const exists = cart.items.find(
    i => i.product.toString() === productId && i.size === size && i.color === color
  )
  if (exists) {
    exists.quantity += quantity
  } else {
    cart.items.push({ product: productId, name, image, price, size, color, quantity })
  }

  await cart.save()
  res.json(cart)
}

// @desc   Remove item from cart
// @route  DELETE /api/cart/:productId
// @access Private
const removeFromCart = async (req, res) => {
  const { size, color } = req.query
  const cart = await Cart.findOne({ user: req.user._id })
  if (!cart) return res.status(404).json({ message: 'Cart not found' })

  cart.items = cart.items.filter(
    i => !(i.product.toString() === req.params.productId && i.size === size && i.color === color)
  )
  await cart.save()
  res.json(cart)
}

// @desc   Clear entire cart
// @route  DELETE /api/cart
// @access Private
const clearCart = async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] })
  res.json({ message: 'Cart cleared' })
}

module.exports = { getCart, syncCart, addToCart, removeFromCart, clearCart }
