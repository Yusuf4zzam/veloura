import { BadgeCheck } from 'lucide-react'
import { formatDate } from '@/shared/lib/format'
import { Rating } from '@/shared/ui/rating'
import type { Review } from '../types'

export function Reviews({ reviews, rating }: { reviews: Review[]; rating: number }) {
  const distribution = [5, 4, 3, 2, 1].map((stars) => ({ stars, count: reviews.filter((r) => r.rating === stars).length }))
  return (
    <section id="reviews" aria-labelledby="reviews-heading" className="scroll-mt-28">
      <h2 id="reviews-heading" className="text-3xl">Reviews</h2>
      <div className="mt-8 grid gap-10 md:grid-cols-[16rem_1fr]">
        <div>
          <p className="font-display text-6xl">{rating.toFixed(1)}</p>
          <Rating value={rating} size="md" className="mt-2" />
          <p className="mt-2 text-[0.8125rem] text-stone">Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
          <ul className="mt-5 space-y-1.5" aria-label="Rating breakdown">
            {distribution.map(({ stars, count }) => (
              <li key={stars} className="flex items-center gap-3 text-[0.75rem] text-stone">
                <span className="w-9">{stars} star</span>
                <span aria-hidden className="h-1 flex-1 bg-sand-soft"><span className="block h-full bg-ink" style={{ width: `${(count / reviews.length) * 100}%` }} /></span>
                <span className="w-4 text-right">{count}</span>
              </li>
            ))}
          </ul>
        </div>
        <ul className="divide-y divide-line">
          {reviews.map((review) => (
            <li key={review.id} className="py-6 first:pt-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Rating value={review.rating} />
                <time dateTime={review.date} className="text-[0.75rem] text-stone">{formatDate(review.date)}</time>
              </div>
              <h3 className="mt-3 font-sans text-[0.9375rem] font-medium tracking-normal">{review.title}</h3>
              <p className="mt-1.5 text-ink-soft">{review.body}</p>
              <p className="mt-3 flex items-center gap-1.5 text-[0.75rem] text-stone">
                {review.author}
                {review.verified ? <span className="inline-flex items-center gap-1"><BadgeCheck className="size-3.5" aria-hidden /> Verified purchase</span> : null}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
