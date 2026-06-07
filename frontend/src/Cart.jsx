function Cart({ cart, removeFromCart, clearCart, onCheckout, updateQuantity }) {
  // Группируем товары
  const grouped = {}
  cart.forEach(item => {
    const key = item.id
    if (!grouped[key]) {
      grouped[key] = { ...item, quantity: 1 }
    } else {
      grouped[key].quantity += 1
    }
  })

  const cartItems = Object.values(grouped)
  const total = cartItems.reduce((sum, item) => sum + (item.discount_price || item.price) * item.quantity, 0)

  const handleQuantityChange = (item, newQuantity) => {
    if (newQuantity < 1) {
      // Удаляем товар, если количество 0
      const index = cart.findIndex(i => i.id === item.id)
      if (index !== -1) removeFromCart(index)
    } else {
      updateQuantity(item.id, newQuantity)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="empty-cart">
        <h2>🛒 Корзина пуста</h2>
        <p>Добавьте товары из каталога</p>
        <button className="continue-shopping" onClick={() => window.location.reload()}>
          📦 Продолжить покупки
        </button>
      </div>
    )
  }

  return (
    <div className="cart-page">
      <h2>🛒 Моя корзина</h2>
      <div className="cart-items">
        {cartItems.map((item) => (
          <div key={item.id} className="cart-item">
            <div className="cart-item-info">
              <h4>{item.name}</h4>
              <p className="cart-item-category">{item.category_name || item.category}</p>
              <div className="cart-item-price-row">
                <span className="cart-item-price">
                  {(item.discount_price || item.price)} BYN
                </span>
                <div className="quantity-controls">
                  <button
                    className="quantity-btn"
                    onClick={() => handleQuantityChange(item, item.quantity - 1)}
                  >
                    -
                  </button>
                  <span className="quantity-value">{item.quantity}</span>
                  <button
                    className="quantity-btn"
                    onClick={() => handleQuantityChange(item, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <span className="cart-item-total">
                  {((item.discount_price || item.price) * item.quantity).toFixed(2)} BYN
                </span>
              </div>
            </div>
            <button
              className="remove-btn"
              onClick={() => {
                const index = cart.findIndex(i => i.id === item.id)
                if (index !== -1) removeFromCart(index)
              }}
            >
              ❌ Удалить
            </button>
          </div>
        ))}
      </div>
      <div className="cart-summary">
        <div className="cart-total">
          <strong>Итого:</strong> {total.toFixed(2)} BYN
        </div>
        <button className="checkout-btn" onClick={onCheckout}>
          ✅ Оформить заказ
        </button>
        <button className="clear-cart-btn" onClick={clearCart}>
          🗑️ Очистить корзину
        </button>
      </div>
    </div>
  )
}

export default Cart