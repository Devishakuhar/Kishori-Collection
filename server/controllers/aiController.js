const Anthropic = require('@anthropic-ai/sdk')
const Product   = require('../models/Product')

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

// @desc   AI Style Assistant chatbot
// @route  POST /api/ai/style
// @access Public
const styleAssistant = async (req, res) => {
  const { message, history = [] } = req.body

  const systemPrompt = `You are a friendly and knowledgeable fashion stylist for Kishori Collection, 
an Indian clothing brand. You help customers with outfit ideas, styling tips, and outfit combinations.
You know about our product categories: Men (kurta, shirts, jeans, trousers), Women (saree, kurti, 
lehenga, western wear), Kids, and Accessories. Keep responses concise, warm, and helpful.
Always suggest products from our store categories when relevant.`

  const messages = [
    ...history,
    { role: 'user', content: message },
  ]

  const response = await anthropic.messages.create({
    model:      'claude-sonnet-4-20250514',
    max_tokens: 500,
    system:     systemPrompt,
    messages,
  })

  res.json({ reply: response.content[0].text })
}

// @desc   AI Size Recommender
// @route  POST /api/ai/size
// @access Public
const sizeRecommender = async (req, res) => {
  const { height, weight, chest, waist, category, productType } = req.body

  const prompt = `A customer wants to buy ${productType || 'clothing'} from the ${category} category.
Their measurements:
- Height: ${height} cm
- Weight: ${weight} kg
${chest ? `- Chest: ${chest} inches` : ''}
${waist ? `- Waist: ${waist} inches` : ''}

Our available sizes: XS, S, M, L, XL, XXL, Free Size

Recommend the best size for Indian clothing sizing standards. 
Reply in JSON format only:
{
  "recommendedSize": "M",
  "confidence": "high",
  "reason": "brief reason",
  "altSize": "L"
}`

  const response = await anthropic.messages.create({
    model:      'claude-sonnet-4-20250514',
    max_tokens: 200,
    messages:   [{ role: 'user', content: prompt }],
  })

  try {
    const text   = response.content[0].text
    const clean  = text.replace(/```json|```/g, '').trim()
    const result = JSON.parse(clean)
    res.json(result)
  } catch {
    res.json({ recommendedSize: 'M', confidence: 'medium', reason: 'Based on average measurements', altSize: 'L' })
  }
}

// @desc   AI Smart Search (natural language)
// @route  POST /api/ai/search
// @access Public
const smartSearch = async (req, res) => {
  const { query } = req.body

  // Ask AI to extract search filters from natural language
  const prompt = `Extract search filters from this clothing search query: "${query}"
Return JSON only:
{
  "keyword": "main search term or empty",
  "category": "men/women/kids/accessories or empty",
  "maxPrice": number or null,
  "minPrice": number or null,
  "color": "color name or empty",
  "occasion": "casual/party/wedding/festive or empty",
  "subCategory": "kurta/saree/jeans etc or empty"
}`

  const aiResponse = await anthropic.messages.create({
    model:      'claude-sonnet-4-20250514',
    max_tokens: 200,
    messages:   [{ role: 'user', content: prompt }],
  })

  let filters = {}
  try {
    const text  = aiResponse.content[0].text
    const clean = text.replace(/```json|```/g, '').trim()
    filters     = JSON.parse(clean)
  } catch {
    filters = { keyword: query }
  }

  // Build MongoDB query from extracted filters
  const dbFilter = { isActive: true }
  if (filters.keyword)     dbFilter.$text              = { $search: filters.keyword }
  if (filters.category)    dbFilter.category           = filters.category
  if (filters.color)       dbFilter['colors.name']     = { $regex: filters.color, $options: 'i' }
  if (filters.occasion)    dbFilter.occasion           = { $regex: filters.occasion, $options: 'i' }
  if (filters.subCategory) dbFilter.subCategory        = { $regex: filters.subCategory, $options: 'i' }
  if (filters.maxPrice || filters.minPrice) {
    dbFilter.price = {}
    if (filters.maxPrice) dbFilter.price.$lte = filters.maxPrice
    if (filters.minPrice) dbFilter.price.$gte = filters.minPrice
  }

  const products = await Product.find(dbFilter).limit(12).select('-reviews')
  res.json({ products, filters, total: products.length })
}

// @desc   Auto-generate product description
// @route  POST /api/ai/generate-description
// @access Private/Admin
const generateProductDescription = async (req, res) => {
  const { name, category, fabric, occasion, colors, sizes } = req.body

  const prompt = `Write a compelling, SEO-friendly product description for an Indian clothing store called "Kishori Collection".

Product: ${name}
Category: ${category}
Fabric: ${fabric || 'not specified'}
Occasion: ${occasion || 'versatile'}
Available Colors: ${colors?.join(', ') || 'multiple'}
Available Sizes: ${sizes?.join(', ') || 'S to XXL'}

Write 2-3 short paragraphs. Focus on style, comfort, and occasion. Keep it warm and inviting. Max 150 words.`

  const response = await anthropic.messages.create({
    model:      'claude-sonnet-4-20250514',
    max_tokens: 300,
    messages:   [{ role: 'user', content: prompt }],
  })

  res.json({ description: response.content[0].text })
}

module.exports = { styleAssistant, sizeRecommender, smartSearch, generateProductDescription }
