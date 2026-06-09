import { Star } from 'lucide-react'
import { cn } from '@/utils/cn'
import { formatRating } from '@/utils/format'

interface RatingProps {
  value: number
  max?: number
  size?: 'sm' | 'md' | 'lg'
  showValue?: boolean
  className?: string
}

const sizeMap = {
  sm: 'w-3 h-3',
  md: 'w-4 h-4',
  lg: 'w-5 h-5',
}

export function Rating({ value, max = 10, size = 'sm', showValue = true, className }: RatingProps) {
  const stars = Math.round((value / max) * 5)

  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={cn(
              sizeMap[size],
              i <= stars ? 'fill-yellow-400 text-yellow-400' : 'text-dark-600'
            )}
          />
        ))}
      </div>
      {showValue && <span className={cn('font-medium text-white', size === 'sm' ? 'text-xs' : 'text-sm')}>{formatRating(value)}</span>}
    </div>
  )
}
