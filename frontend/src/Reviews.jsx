import { useState, useEffect } from 'react'
import { useAuth } from './AuthContext'

function Reviews({ productId }) {
  const [reviews, setReviews] = useState([])
  const [avgRating, setAvgRating] = useState(0)
  const [reviewsCount, setReviewsCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    rating: 5,
    comment: ''
  })
  const [submitting, setSubmitting] = useState(false)
  const { user, token } = useAuth()

  useEffect(() => {
    loadReviews()
  }, [productId])

  const loadReviews = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/reviews/product/${productId}/`)
      const data = await response.json()
      setReviews(data.reviews || [])
      setAvgRating(data.avg_rating || 0)
      setReviewsCount(data.reviews_count || 0)
    } catch (error) {
      console.error('Ошибка загрузки отзывов:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) {
      alert('Для отзыва необходимо войти в аккаунт')
      setShowForm(false)
      return
    }
    setSubmitting(true)
    try {
      const response = await fetch(`http://127.0.0.1:8000/api/reviews/product/${productId}/create/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Token ${token}`
        },
        body: JSON.stringify({
          rating: formData.rating,
          comment: formData.comment
        })
      })

      if (response.ok) {
        setShowForm(false)
        setFormData({ rating: 5, comment: '' })
        loadReviews()
        alert('✅ Спасибо за отзыв! Он будет опубликован после проверки.')
      } else {
        const error = await response.json()
        alert(error.error || '❌ Ошибка при отправке отзыва')
      }
    } catch (error) {
      console.error('Ошибка:', error)
      alert('❌ Ошибка при отправке отзыва')
    } finally {
      setSubmitting(false)
    }
  }

  const renderStars = (rating) => {
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating)
  }

  if (loading) return <div className="reviews-loading">Загрузка отзывов...</div>

  return (
    <div className="reviews-section">
      <div className="reviews-header">
        <h3>📝 Отзывы ({reviewsCount})</h3>
        <div className="avg-rating">
          <span className="rating-stars">{renderStars(Math.round(avgRating))}</span>
          <span className="rating-value">{avgRating} / 5</span>
        </div>
        <button className="write-review-btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✖ Отмена' : '✍️ Написать отзыв'}
        </button>
      </div>

      {showForm && (
        <form className="review-form" onSubmit={handleSubmit}>
          <div className="rating-select">
            <label>Ваша оценка:</label>
            <div className="stars-input">
              {[1, 2, 3, 4, 5].map(star => (
                <span
                  key={star}
                  className={`star ${formData.rating >= star ? 'active' : ''}`}
                  onClick={() => setFormData({ ...formData, rating: star })}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
          <textarea
            placeholder="Ваш комментарий..."
            value={formData.comment}
            onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
            rows="4"
            required
          />
          <button type="submit" disabled={submitting}>
            {submitting ? 'Отправка...' : '📤 Отправить отзыв'}
          </button>
        </form>
      )}

      <div className="reviews-list">
        {reviews.length === 0 ? (
          <p className="no-reviews">Пока нет отзывов. Будьте первым!</p>
        ) : (
          reviews.map(review => (
            <div key={review.id} className="review-card">
              <div className="review-header">
                <strong>{review.username || review.user_name}</strong>
                <span className="review-stars">{renderStars(review.rating)}</span>
                <span className="review-date">{new Date(review.created_at).toLocaleDateString('ru-RU')}</span>
              </div>
              <p className="review-comment">{review.comment}</p>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default Reviews