const jwt      = require('jsonwebtoken')
const User     = require('../models/User')

// Generate JWT token
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || '30d' })

// @desc   Register new user
// @route  POST /api/auth/register
// @access Public
const register = async (req, res) => {
  const { name, email, password } = req.body

  if (!name || !email || !password)
    return res.status(400).json({ message: 'Please fill all fields' })

  const exists = await User.findOne({ email })
  if (exists)
    return res.status(400).json({ message: 'Email already registered' })

  const user = await User.create({ name, email, password })

  res.status(201).json({
    _id:   user._id,
    name:  user.name,
    email: user.email,
    role:  user.role,
    token: generateToken(user._id),
  })
}

// @desc   Login user
// @route  POST /api/auth/login
// @access Public
const login = async (req, res) => {
  const { email, password } = req.body

  if (!email || !password)
    return res.status(400).json({ message: 'Please enter email and password' })

  // Need password field (it's select:false by default)
  const user = await User.findOne({ email }).select('+password')

  if (!user || !(await user.matchPassword(password)))
    return res.status(401).json({ message: 'Invalid email or password' })

  if (!user.isActive)
    return res.status(403).json({ message: 'Account has been deactivated' })

  res.json({
    _id:    user._id,
    name:   user.name,
    email:  user.email,
    role:   user.role,
    avatar: user.avatar,
    token:  generateToken(user._id),
  })
}

// @desc   Get logged-in user profile
// @route  GET /api/auth/profile
// @access Private
const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id)
  if (!user) return res.status(404).json({ message: 'User not found' })
  res.json(user)
}

// @desc   Update profile
// @route  PUT /api/auth/profile
// @access Private
const updateProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select('+password')

  const { name, email, phone, password, avatar } = req.body

  if (name)   user.name   = name
  if (email)  user.email  = email
  if (phone)  user.phone  = phone
  if (avatar) user.avatar = avatar
  if (password) {
    if (password.length < 6)
      return res.status(400).json({ message: 'Password must be at least 6 characters' })
    user.password = password
  }

  const updated = await user.save()
  res.json({
    _id:    updated._id,
    name:   updated.name,
    email:  updated.email,
    role:   updated.role,
    avatar: updated.avatar,
    token:  generateToken(updated._id),
  })
}

// @desc   Add/update shipping address
// @route  POST /api/auth/address
// @access Private
const addAddress = async (req, res) => {
  const user = await User.findById(req.user._id)
  const { fullName, phone, street, city, state, pincode, isDefault } = req.body

  // If new address is default, unset others
  if (isDefault) {
    user.addresses.forEach(a => { a.isDefault = false })
  }

  user.addresses.push({ fullName, phone, street, city, state, pincode, isDefault })
  await user.save()
  res.json(user.addresses)
}

// @desc   Delete an address
// @route  DELETE /api/auth/address/:addressId
// @access Private
const deleteAddress = async (req, res) => {
  const user = await User.findById(req.user._id)
  user.addresses = user.addresses.filter(
    a => a._id.toString() !== req.params.addressId
  )
  await user.save()
  res.json({ message: 'Address removed' })
}

module.exports = { register, login, getProfile, updateProfile, addAddress, deleteAddress }
