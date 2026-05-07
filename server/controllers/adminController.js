const User    = require('../models/User')
const Product = require('../models/Product')
const Order   = require('../models/Order')

// @desc   Dashboard stats
// @route  GET /api/admin/stats
// @access Private/Admin
const getDashboardStats = async (req, res) => {
  const [
    totalUsers,
    totalProducts,
    totalOrders,
    revenueData,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Product.countDocuments({ isActive: true }),
    Order.countDocuments(),
    Order.aggregate([
      { $match: { isPaid: true } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
    Order.find().sort({ createdAt: -1 }).limit(5)
      .populate('user', 'name email'),
    Product.find({ stock: { $lt: 10 }, isActive: true })
      .select('name stock images').limit(5),
  ])

  // Monthly revenue (last 6 months)
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

  const monthlyRevenue = await Order.aggregate([
    { $match: { isPaid: true, createdAt: { $gte: sixMonthsAgo } } },
    {
      $group: {
        _id:     { month: { $month: '$createdAt' }, year: { $year: '$createdAt' } },
        revenue: { $sum: '$totalPrice' },
        orders:  { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ])

  res.json({
    totalUsers,
    totalProducts,
    totalOrders,
    totalRevenue:    revenueData[0]?.total || 0,
    recentOrders,
    lowStockProducts,
    monthlyRevenue,
  })
}

// @desc   Get all users
// @route  GET /api/admin/users
// @access Private/Admin
const getAllUsers = async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 })
  res.json(users)
}

// @desc   Toggle user active/inactive
// @route  PUT /api/admin/users/:id
// @access Private/Admin
const toggleUserStatus = async (req, res) => {
  const user = await User.findById(req.params.id)
  if (!user) return res.status(404).json({ message: 'User not found' })
  if (user.role === 'admin') return res.status(400).json({ message: 'Cannot modify admin accounts' })

  user.isActive = !user.isActive
  await user.save()
  res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, isActive: user.isActive })
}

// @desc   Get all products (admin — includes inactive)
// @route  GET /api/admin/products
// @access Private/Admin
const getAllProductsAdmin = async (req, res) => {
  const { page = 1, limit = 20, category } = req.query
  const filter = category ? { category } : {}

  const total    = await Product.countDocuments(filter)
  const products = await Product.find(filter)
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .select('-reviews')

  res.json({ products, total, pages: Math.ceil(total / limit) })
}

module.exports = { getDashboardStats, getAllUsers, toggleUserStatus, getAllProductsAdmin }
