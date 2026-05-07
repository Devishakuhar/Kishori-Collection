const mongoose = require('mongoose')

const reviewSchema = new mongoose.Schema({
  user:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:    { type: String, required: true },
  rating:  { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true },
}, { timestamps: true })

const productSchema = new mongoose.Schema({
  name: {
    type: String, required: [true, 'Product name is required'], trim: true,
  },
  description: {
    type: String, required: [true, 'Description is required'],
  },
  price: {
    type: Number, required: [true, 'Price is required'], min: 0,
  },
  discountPrice: {
    type: Number, default: 0, // 0 means no discount
  },
  category: {
    type: String,
    required: true,
    enum: ['men', 'women', 'kids', 'accessories'],
    lowercase: true,
  },
  subCategory: {
    type: String, // e.g. "kurta", "jeans", "saree", "t-shirt"
    lowercase: true, trim: true,
  },
  images: [{ type: String }], // Cloudinary URLs

  sizes: [{
    type: String,
    enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'],
  }],

  colors: [{
    name:  { type: String },  // e.g. "Red"
    hex:   { type: String },  // e.g. "#FF0000"
    stock: { type: Number, default: 0 },
  }],

  stock:      { type: Number, required: true, default: 0 },
  sold:       { type: Number, default: 0 },
  fabric:     { type: String, default: '' },  // e.g. "Cotton", "Silk"
  occasion:   { type: String, default: '' },  // e.g. "Casual", "Party", "Wedding"
  tags:       [{ type: String }],             // e.g. ["summer", "trending"]

  reviews:    [reviewSchema],
  rating:     { type: Number, default: 0 },
  numReviews: { type: Number, default: 0 },

  isFeatured: { type: Boolean, default: false },
  isActive:   { type: Boolean, default: true },
}, { timestamps: true })

// Auto-calculate average rating when reviews change
productSchema.methods.calcRating = function () {
  if (this.reviews.length === 0) {
    this.rating = 0; this.numReviews = 0
  } else {
    const total = this.reviews.reduce((acc, r) => acc + r.rating, 0)
    this.rating = (total / this.reviews.length).toFixed(1)
    this.numReviews = this.reviews.length
  }
}

// Text index for search
productSchema.index({ name: 'text', description: 'text', tags: 'text' })

module.exports = mongoose.model('Product', productSchema)
