const Order   = require('../models/Order')
const Product = require('../models/Product')
const Cart    = require('../models/Cart')

// Helper: calculate prices
const calcPrices = (items) => {
  const itemsPrice    = items.reduce((acc, i) => acc + i.price * i.quantity, 0)
  const shippingPrice = itemsPrice > 499 ? 0 : 60  // Free shipping above ₹499
  const taxPrice      = Number((itemsPrice * 0.05).toFixed(2)) // 5% GST
  const totalPrice    = itemsPrice + shippingPrice + taxPrice
  return { itemsPrice, shippingPrice, taxPrice, totalPrice }
}

// @desc   Create new order
// @route  POST /api/orders
// @access Private
const createOrder = async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body

  if (!orderItems || orderItems.length === 0)
    return res.status(400).json({ message: 'No items in order' })

  const { itemsPrice, shippingPrice, taxPrice, totalPrice } = calcPrices(orderItems)

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress,
    paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    statusHistory: [{ status: 'pending', note: 'Order placed' }],
  })

  // Clear DB cart after order placed
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] })

  res.status(201).json(order)
}

// @desc   Get logged-in user's orders
// @route  GET /api/orders/mine
// @access Private
const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate('orderItems.product', 'name images')
  res.json(orders)
}

// @desc   Get order by ID
// @route  GET /api/orders/:id
// @access Private
const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email')
    .populate('orderItems.product', 'name images')

  if (!order) return res.status(404).json({ message: 'Order not found' })

  // Only owner or admin can view
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ message: 'Not authorized' })

  res.json(order)
}

// @desc   Mark order as paid (after payment verification)
// @route  PUT /api/orders/:id/pay
// @access Private
const markAsPaid = async (req, res) => {
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ message: 'Order not found' })

  order.isPaid          = true
  order.paidAt          = Date.now()
  order.orderStatus     = 'confirmed'
  order.paymentResult   = req.body
  order.statusHistory.push({ status: 'confirmed', note: 'Payment received' })

  // Decrement stock for each product
  for (const item of order.orderItems) {
    await Product.findByIdAndUpdate(item.product, {
      $inc: { stock: -item.quantity, sold: item.quantity }
    })
  }

  const updated = await order.save()
  res.json(updated)
}

// @desc   Cancel order
// @route  PUT /api/orders/:id/cancel
// @access Private
const cancelOrder = async (req, res) => {
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ message: 'Order not found' })

  if (['shipped', 'delivered'].includes(order.orderStatus))
    return res.status(400).json({ message: 'Cannot cancel order at this stage' })

  order.orderStatus = 'cancelled'
  order.statusHistory.push({ status: 'cancelled', note: req.body.reason || 'Cancelled by user' })
  await order.save()
  res.json({ message: 'Order cancelled' })
}

// ==============================
// ADMIN
// ==============================

// @desc   Get all orders
// @route  GET /api/admin/orders
// @access Private/Admin
const getAllOrders = async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query
  const filter = status ? { orderStatus: status } : {}

  const total  = await Order.countDocuments(filter)
  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))

  res.json({ orders, total, pages: Math.ceil(total / limit) })
}

// @desc   Update order status
// @route  PUT /api/admin/orders/:id
// @access Private/Admin
const updateOrderStatus = async (req, res) => {
  const { status, note, trackingNumber } = req.body
  const order = await Order.findById(req.params.id)
  if (!order) return res.status(404).json({ message: 'Order not found' })

  order.orderStatus = status
  order.statusHistory.push({ status, note: note || `Status updated to ${status}` })
  if (trackingNumber) order.trackingNumber = trackingNumber
  if (status === 'delivered') order.deliveredAt = Date.now()

  const updated = await order.save()
  res.json(updated)
}

module.exports = {
  createOrder, getMyOrders, getOrderById, markAsPaid, cancelOrder,
  getAllOrders, updateOrderStatus,
}
