// Run this once to populate your database:
// cd server && node utils/seed.js

require('dotenv').config()
const mongoose = require('mongoose')
const bcrypt   = require('bcryptjs')
const connectDB = require('../config/db')

const User    = require('../models/User')
const Product = require('../models/Product')
const Order   = require('../models/Order')

const sampleProducts = [
  {
    name: 'Floral Printed Kurti',
    description: 'A beautiful floral printed kurti perfect for casual outings and festive occasions. Made with soft cotton fabric that keeps you comfortable all day long.',
    price: 799,
    discountPrice: 599,
    category: 'women',
    subCategory: 'kurti',
    images: ['https://via.placeholder.com/400x500?text=Floral+Kurti'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Pink', hex: '#FFC0CB', stock: 20 },
      { name: 'Blue', hex: '#87CEEB', stock: 15 },
    ],
    stock: 35,
    fabric: 'Cotton',
    occasion: 'Casual',
    tags: ['kurti', 'floral', 'summer', 'women'],
    isFeatured: true,
  },
  {
    name: 'Men\'s Slim Fit Kurta',
    description: 'A classic slim fit kurta for men. Ideal for festivals, family events, and casual gatherings. Available in vibrant colors with fine cotton fabric.',
    price: 999,
    discountPrice: 799,
    category: 'men',
    subCategory: 'kurta',
    images: ['https://via.placeholder.com/400x500?text=Mens+Kurta'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'White', hex: '#FFFFFF', stock: 25 },
      { name: 'Navy', hex: '#000080', stock: 20 },
    ],
    stock: 45,
    fabric: 'Cotton Blend',
    occasion: 'Festive',
    tags: ['kurta', 'men', 'festive', 'ethnic'],
    isFeatured: true,
  },
  {
    name: 'Embroidered Lehenga Choli',
    description: 'A stunning embroidered lehenga choli for weddings and special occasions. Features intricate threadwork and a flowing skirt that adds elegance to your look.',
    price: 4999,
    discountPrice: 3999,
    category: 'women',
    subCategory: 'lehenga',
    images: ['https://via.placeholder.com/400x500?text=Lehenga+Choli'],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [
      { name: 'Red', hex: '#FF0000', stock: 10 },
      { name: 'Green', hex: '#228B22', stock: 8 },
    ],
    stock: 18,
    fabric: 'Silk',
    occasion: 'Wedding',
    tags: ['lehenga', 'bridal', 'wedding', 'party'],
    isFeatured: true,
  },
  {
    name: 'Casual Cotton T-Shirt',
    description: 'A comfortable everyday t-shirt made from 100% pure cotton. Perfect for casual outings, gym, or just lounging around at home.',
    price: 399,
    category: 'men',
    subCategory: 't-shirt',
    images: ['https://via.placeholder.com/400x500?text=Cotton+TShirt'],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    colors: [
      { name: 'Black', hex: '#000000', stock: 30 },
      { name: 'Grey', hex: '#808080', stock: 25 },
      { name: 'White', hex: '#FFFFFF', stock: 30 },
    ],
    stock: 85,
    fabric: 'Cotton',
    occasion: 'Casual',
    tags: ['tshirt', 'casual', 'men', 'everyday'],
  },
  {
    name: 'Silk Saree with Blouse',
    description: 'An exquisite silk saree with intricate golden border, comes with a matching blouse piece. Perfect for pujas, festivals, and family functions.',
    price: 2999,
    discountPrice: 2499,
    category: 'women',
    subCategory: 'saree',
    images: ['https://via.placeholder.com/400x500?text=Silk+Saree'],
    sizes: ['Free Size'],
    colors: [
      { name: 'Yellow', hex: '#FFD700', stock: 12 },
      { name: 'Purple', hex: '#800080', stock: 10 },
    ],
    stock: 22,
    fabric: 'Silk',
    occasion: 'Festive',
    tags: ['saree', 'silk', 'traditional', 'festive'],
    isFeatured: true,
  },
  {
    name: 'Kids Ethnic Suit Set',
    description: 'Adorable ethnic suit set for kids. Made with soft breathable fabric that is gentle on skin. Perfect for festivals and family gatherings.',
    price: 699,
    discountPrice: 549,
    category: 'kids',
    subCategory: 'suit',
    images: ['https://via.placeholder.com/400x500?text=Kids+Suit'],
    sizes: ['2-3Y', '4-5Y', '6-7Y', '8-9Y'],
    colors: [
      { name: 'Orange', hex: '#FFA500', stock: 15 },
      { name: 'Blue', hex: '#4169E1', stock: 15 },
    ],
    stock: 30,
    fabric: 'Cotton',
    occasion: 'Festive',
    tags: ['kids', 'ethnic', 'festive', 'suit'],
  },
]

const sampleAdmin = {
  name:     'Admin',
  email:    'admin@kishoricollection.com',
  password: 'admin123',
  role:     'admin',
}

const seedDB = async () => {
  try {
    await connectDB()
    console.log('🌱 Seeding database...')

    // Clear existing data
    await Promise.all([
      User.deleteMany(),
      Product.deleteMany(),
      Order.deleteMany(),
    ])
    console.log('🗑️  Cleared existing data')

    // Create admin user
    const admin = await User.create(sampleAdmin)
    console.log(`👤 Admin created: ${admin.email} / password: admin123`)

    // Create products
    const products = await Product.insertMany(sampleProducts)
    console.log(`📦 ${products.length} products created`)

    console.log('\n✅ Database seeded successfully!')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('Admin login:')
    console.log('  Email:    admin@kishoricollection.com')
    console.log('  Password: admin123')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')

    process.exit(0)
  } catch (err) {
    console.error('❌ Seed error:', err)
    process.exit(1)
  }
}

seedDB()
