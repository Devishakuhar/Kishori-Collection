import { useState, useEffect } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useProducts } from '../hooks/useShop'
import ProductGrid from '../components/product/ProductGrid'
import Pagination from '../components/common/Pagination'
import { FiFilter, FiX, FiChevronDown } from 'react-icons/fi'

const SIZES     = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size']
const SORTS     = [
  { value: 'newest',     label: 'Newest First' },
  { value: 'popular',    label: 'Most Popular' },
  { value: 'rating',     label: 'Top Rated' },
  { value: 'price-asc',  label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
]
const OCCASIONS = ['Casual', 'Festive', 'Wedding', 'Party', 'Office']
const SUB_CATS  = {
  women: ['Kurti', 'Saree', 'Lehenga', 'Suit', 'Western'],
  men:   ['Kurta', 'Shirt', 'T-Shirt', 'Jeans', 'Trousers'],
  kids:  ['Suit', 'Frock', 'T-Shirt', 'Jeans'],
}

const FilterSection = ({ title, children }) => {
  const [open, setOpen] = useState(true)
  return (
    <div className="border-b border-gray-100 pb-4 mb-4">
      <button onClick={() => setOpen(o => !o)}
        className="flex items-center justify-between w-full mb-3">
        <span className="text-sm font-semibold text-dark">{title}</span>
        <FiChevronDown size={15} className={`text-gray-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && children}
    </div>
  )
}

const ShopPage = () => {
  const { category }          = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [mobileFilter, setMobileFilter] = useState(false)

  const [filters, setFilters] = useState({
    category:    category || '',
    subCategory: searchParams.get('sub') || '',
    sort:        searchParams.get('sort') || 'newest',
    size:        '',
    minPrice:    '',
    maxPrice:    '',
    occasion:    '',
    page:        1,
  })

  useEffect(() => {
    setFilters(f => ({ ...f, category: category || '', page: 1 }))
  }, [category])

  const { data, isLoading } = useProducts(filters)

  const set = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }))
  const clearAll = () => setFilters(f => ({
    ...f, subCategory: '', size: '', minPrice: '', maxPrice: '', occasion: '', page: 1
  }))

  const activeCount = [filters.subCategory, filters.size, filters.minPrice, filters.occasion]
    .filter(Boolean).length

  const FilterPanel = () => (
    <div className="space-y-0">
      {/* Sort (mobile only inside panel) */}
      <FilterSection title="Sort By">
        <div className="space-y-1.5">
          {SORTS.map(s => (
            <label key={s.value} className="flex items-center gap-2 cursor-pointer">
              <input type="radio" name="sort" checked={filters.sort === s.value}
                onChange={() => set('sort', s.value)}
                className="accent-primary-600" />
              <span className="text-sm text-gray-600">{s.label}</span>
            </label>
          ))}
        </div>
      </FilterSection>

      {/* Sub-categories */}
      {SUB_CATS[filters.category] && (
        <FilterSection title="Type">
          <div className="flex flex-wrap gap-2">
            {SUB_CATS[filters.category].map(s => (
              <button key={s} onClick={() => set('subCategory', filters.subCategory === s.toLowerCase() ? '' : s.toLowerCase())}
                className={`text-xs px-3 py-1.5 rounded-full border transition ${
                  filters.subCategory === s.toLowerCase()
                    ? 'bg-primary-600 text-white border-primary-600'
                    : 'border-gray-200 text-gray-600 hover:border-primary-400'
                }`}>
                {s}
              </button>
            ))}
          </div>
        </FilterSection>
      )}

      {/* Size */}
      <FilterSection title="Size">
        <div className="flex flex-wrap gap-2">
          {SIZES.map(s => (
            <button key={s} onClick={() => set('size', filters.size === s ? '' : s)}
              className={`text-xs px-3 py-1.5 rounded border font-medium transition ${
                filters.size === s
                  ? 'bg-dark text-white border-dark'
                  : 'border-gray-200 text-gray-600 hover:border-gray-400'
              }`}>
              {s}
            </button>
          ))}
        </div>
      </FilterSection>

      {/* Price */}
      <FilterSection title="Price Range">
        <div className="flex gap-2 items-center">
          <input type="number" placeholder="Min ₹" value={filters.minPrice}
            onChange={e => set('minPrice', e.target.value)}
            className="input-field text-xs py-2" />
          <span className="text-gray-400">–</span>
          <input type="number" placeholder="Max ₹" value={filters.maxPrice}
            onChange={e => set('maxPrice', e.target.value)}
            className="input-field text-xs py-2" />
        </div>
      </FilterSection>

      {/* Occasion */}
      <FilterSection title="Occasion">
        <div className="space-y-1.5">
          {OCCASIONS.map(o => (
            <label key={o} className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={filters.occasion === o}
                onChange={() => set('occasion', filters.occasion === o ? '' : o)}
                className="accent-primary-600" />
              <span className="text-sm text-gray-600">{o}</span>
            </label>
          ))}
        </div>
      </FilterSection>
    </div>
  )

  return (
    <div className="container-custom section-padding">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-semibold text-dark capitalize">
            {category ? `${category}'s Collection` : 'All Products'}
          </h1>
          {data && <p className="text-sm text-gray-500 mt-1">{data.total} products</p>}
        </div>
        <div className="flex items-center gap-3">
          {activeCount > 0 && (
            <button onClick={clearAll} className="text-xs text-primary-600 flex items-center gap-1">
              <FiX size={13} /> Clear ({activeCount})
            </button>
          )}
          {/* Mobile filter toggle */}
          <button onClick={() => setMobileFilter(true)}
            className="md:hidden btn-outline text-sm py-2 px-4 flex items-center gap-2">
            <FiFilter size={14} /> Filters {activeCount > 0 && `(${activeCount})`}
          </button>
        </div>
      </div>

      <div className="flex gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <FilterPanel />
        </aside>

        {/* Products */}
        <div className="flex-1">
          <ProductGrid products={data?.products} isLoading={isLoading} />
          <Pagination page={filters.page} pages={data?.pages || 1}
            onPageChange={p => setFilters(f => ({ ...f, page: p }))} />
        </div>
      </div>

      {/* Mobile filter drawer */}
      {mobileFilter && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/40" onClick={() => setMobileFilter(false)} />
          <div className="w-72 bg-white h-full overflow-y-auto p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-semibold">Filters</h3>
              <button onClick={() => setMobileFilter(false)}><FiX size={20} /></button>
            </div>
            <FilterPanel />
            <button onClick={() => setMobileFilter(false)} className="btn-primary w-full mt-4">
              Apply Filters
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ShopPage
