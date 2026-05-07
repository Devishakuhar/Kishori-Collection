import { getStars } from '../../utils/helpers'

const StarRating = ({ rating, size = 16, showNumber = false }) => {
  const stars = getStars(rating)
  return (
    <div className="flex items-center gap-1">
      {stars.map((type, i) => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill="none">
          {type === 'full' && (
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
              fill="#FBBF24" stroke="#FBBF24" strokeWidth="1" />
          )}
          {type === 'half' && (
            <>
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77V2z" fill="#FBBF24" />
              <path d="M12 2L8.91 8.26 2 9.27l5 4.87-1.18 6.88L12 17.77V2z" fill="#E5E7EB" />
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
                stroke="#FBBF24" strokeWidth="1" fill="none" />
            </>
          )}
          {type === 'empty' && (
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
              fill="#E5E7EB" stroke="#D1D5DB" strokeWidth="1" />
          )}
        </svg>
      ))}
      {showNumber && <span className="text-sm text-gray-500 ml-1">{rating} / 5</span>}
    </div>
  )
}

export default StarRating
