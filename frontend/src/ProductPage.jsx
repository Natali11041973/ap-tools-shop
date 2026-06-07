import { useState, useEffect } from 'react'
import { useAuth } from './AuthContext'
import { getImageUrl } from './utils/imageUtils'
import Reviews from './Reviews'

function ProductPage({ productId, addToCart, toggleWishlist, wishlist, onBack }) {
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [relatedProducts, setRelatedProducts] = useState([])
  const [quantity, setQuantity] = useState(1)
  const { user } = useAuth()

  useEffect(() => {
    // Загружаем товар
    fetch(`http://127.0.0.1:8000/api/products/${productId}/`)
      .then(res => res.json())
      .then(data => {
        setProduct(data)
        // Загружаем похожие товары (из той же категории)
        return fetch(`http://127.0.0.1:8000/api/products/?category=${data.category}`)
      })
      .then(res => res.json())
      .then(data => {
        const products = data.results || data
        setRelatedProducts(products.filter(p => p.id !== productId).slice(0, 4))
        setLoading(false)
      })
      .catch(err => {
        console.error('Ошибка загрузки товара:', err)
        setLoading(false)
      })
  }, [productId])

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product)
    }
    alert(`✅ ${product.name} (${quantity} шт.) добавлен в корзину!`)
  }

  const isInWishlist = product && wishlist.some(item => item.id === product.id)

  if (loading) {
    return (
      <div className="product-page-loading">
        <div className="spinner"></div>
        <p>Загрузка товара...</p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="product-page-error">
        <h2>❌ Товар не найден</h2>
        <button onClick={() => window.history.back()}>← Вернуться назад</button>
      </div>
    )
  }

  const hasDiscount = product.discount_price && product.discount_price < product.price
  const displayPrice = hasDiscount ? product.discount_price : product.price
  const oldPrice = hasDiscount ? product.price : null

  return (
    <div className="product-page">
      <button className="back-btn" onClick={() => onBack && onBack()}>
        ← Назад в каталог
      </button>

      <div className="product-page-grid">
        <div className="product-page-gallery">
          {product.image && (
            <img
              src={getImageUrl(product.image)}
              alt={product.name}
              className="product-page-main-image"
            />
          )}
        </div>

        <div className="product-page-info">
          <h1>{product.name}</h1>
          <p className="product-page-category">{product.category_name || product.category}</p>

          <div className="product-page-price">
            {hasDiscount ? (
              <>
                <span className="old-price">{oldPrice} BYN</span>
                <span className="current-price">{displayPrice} BYN</span>
              </>
            ) : (
              <span className="current-price">{displayPrice} BYN</span>
            )}
          </div>

          <p className="product-page-stock">
            📦 В наличии: {product.stock} шт.
          </p>

          <div className="product-page-quantity">
            <label>Количество:</label>
            <div className="quantity-selector">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
              <span>{quantity}</span>
              <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
            </div>
          </div>

          <div className="product-page-buttons">
            <button className="add-to-cart-btn" onClick={handleAddToCart}>
              🛒 Добавить в корзину
            </button>
            <button
              className={`wishlist-btn ${isInWishlist ? 'active' : ''}`}
              onClick={() => toggleWishlist(product)}
            >
              {isInWishlist ? '❤️ В избранном' : '🤍 В избранное'}
            </button>
          </div>

          {product.description && (
            <div className="product-page-description">
              <h3>Описание</h3>
              <p>{product.description}</p>
            </div>
          )}
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="related-products">
          <h3>Похожие товары</h3>
          <div className="related-products-grid">
            {relatedProducts.map(relProduct => (
              <div key={relProduct.id} className="related-product-card">
                {relProduct.image && (
                  <img
                    src={getImageUrl(relProduct.image)}
                    alt={relProduct.name}
                    onClick={() => window.location.href = `/product/${relProduct.id}`}
                  />
                )}
                <h4>{relProduct.name}</h4>
                <p>{relProduct.discount_price || relProduct.price} BYN</p>
                <button onClick={() => addToCart(relProduct)}>🛒 В корзину</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === ОТЗЫВЫ === */}
      <Reviews productId={product.id} />
    </div>
  )
}

export default ProductPage