const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema({
  product:  { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name:     { type: String, required: true },
  image:    { type: String, required: true },
  price:    { type: Number, required: true },
  size:     { type: String, required: true },
  color:    { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
})

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true,
  },
  orderItems: [orderItemSchema],

  shippingAddress: {
    fullName: { type: String, required: true },
    phone:    { type: String, required: true },
    street:   { type: String, required: true },
    city:     { type: String, required: true },
    state:    { type: String, required: true },
    pincode:  { type: String, required: true },
  },

  paymentMethod: {
    type: String,
    enum: ['razorpay', 'stripe', 'cod'],
    required: true,
  },
  paymentResult: {
    razorpayOrderId:   String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    stripePaymentId:   String,
    status:            String,
    paidAt:            Date,
  },

  itemsPrice:    { type: Number, required: true, default: 0 },
  shippingPrice: { type: Number, required: true, default: 0 },
  taxPrice:      { type: Number, required: true, default: 0 },
  totalPrice:    { type: Number, required: true, default: 0 },

  isPaid:       { type: Boolean, default: false },
  paidAt:       { type: Date },

  orderStatus: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
    default: 'pending',
  },
  statusHistory: [{
    status:    String,
    timestamp: { type: Date, default: Date.now },
    note:      String,
  }],

  trackingNumber: { type: String, default: '' },
  deliveredAt:    { type: Date },
}, { timestamps: true })

module.exports = mongoose.model('Order', orderSchema)
