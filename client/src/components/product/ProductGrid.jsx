import ProductCard from './ProductCard'

const SkeletonCard = () => (
  <div className="animate-pulse">
    <div className="bg-gray-200 aspect-[3/4] rounded-xl mb-3" />
    <div className="space-y-2 px-1">
      <div className="h-3 bg-gray-200 rounded w-1/3" />
      <div className="h-4 bg-gray-200 rounded w-3/4" />
      <div className="h-4 bg-gray-200 rounded w-1/2" />
    </div>
  </div>
)

const ProductGrid = ({ products, isLoading, cols = 4 }) => {
  const gridClass = {
    2: 'grid-cols-2 md:grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  }[cols] || 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'

  if (isLoading) {
    return (
      <div className={`grid ${gridClass} gap-4 md:gap-6`}>
        {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  if (!products?.length) {
    return (
      <div className="text-center py-20">
        <p className="text-5xl mb-4">👗</p>
        <p className="text-gray-500 text-lg">No products found</p>
        <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
      </div>
    )
  }

  return (
    <div className={`grid ${gridClass} gap-4 md:gap-6`}>
      {products.map(product => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  )
}

export default ProductGrid
