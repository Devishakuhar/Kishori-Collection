const Razorpay = require('razorpay')
const crypto   = require('crypto')
const Order    = require('../models/Order')

// Lazy init — only created when payment route is called, not at startup
// This prevents crash when RAZORPAY keys are not yet set in .env
const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error('Razorpay keys not configured in .env file')
  }
  return new Razorpay({
    key_id:     process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  })
}

// @desc   Create Razorpay order
// @route  POST /api/payment/razorpay
// @access Private
const createRazorpayOrder = async (req, res) => {
  const { amount } = req.body

  const razorpay = getRazorpay()

  const options = {
    amount:   Math.round(amount * 100), // convert ₹ to paise
    currency: 'INR',
    receipt:  `receipt_${Date.now()}`,
  }

  const order = await razorpay.orders.create(options)
  res.json({
    orderId:  order.id,
    amount:   order.amount,
    currency: order.currency,
    key:      process.env.RAZORPAY_KEY_ID,
  })
}

// @desc   Verify Razorpay payment signature
// @route  POST /api/payment/verify
// @access Private
const verifyPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = req.body

  const body     = razorpay_order_id + '|' + razorpay_payment_id
  const expected = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(body.toString())
    .digest('hex')

  if (expected !== razorpay_signature)
    return res.status(400).json({ message: 'Payment verification failed' })

  const order = await Order.findById(orderId)
  if (!order) return res.status(404).json({ message: 'Order not found' })

  order.isPaid      = true
  order.paidAt      = Date.now()
  order.orderStatus = 'confirmed'
  order.paymentResult = {
    razorpayOrderId:   razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    razorpaySignature: razorpay_signature,
    status:            'paid',
    paidAt:            new Date(),
  }
  order.statusHistory.push({ status: 'confirmed', note: 'Payment received via Razorpay' })
  await order.save()

  res.json({ message: 'Payment verified successfully', order })
}

module.exports = { createRazorpayOrder, verifyPayment }