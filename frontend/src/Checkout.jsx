import { useState } from 'react'

function Checkout({ cart, clearCart, onClose, user }) {
  const [formData, setFormData] = useState({
    first_name: user?.name?.split(' ')[0] || '',
    last_name: user?.name?.split(' ')[1] || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    postal_code: '',
    comment: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const orderData = {
      first_name: formData.first_name,
      last_name: formData.last_name,
      email: formData.email,
      phone: formData.phone,
      address: formData.address,
      city: formData.city,
      postal_code: formData.postal_code,
      items: cartItems.map(item => ({
        id: item.id,
        name: item.name,
        price: item.discount_price || item.price,
        quantity: item.quantity
      })),
      total_price: total
    }

    try {
      const response = await fetch('http://127.0.0.1:8000/simple-order/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(orderData)
        })

      if (response.status === 401) {
        alert('🔐 Для оформления заказа необходимо войти в аккаунт!')
        onClose()
        return
      }

      if (response.ok) {
        setSuccess(true)
        clearCart()
        setTimeout(() => {
          onClose()
        }, 3000)
      } else {
        const error = await response.json()
        alert(error.error || 'Ошибка при оформлении заказа')
      }
    } catch (error) {
      console.error('Ошибка:', error)
      alert('Ошибка при оформлении заказа')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="checkout-success">
        <h2>✅ Заказ успешно оформлен!</h2>
        <p>Спасибо за покупку!</p>
        <p>Мы свяжемся с вами в ближайшее время.</p>
      </div>
    )
  }

  if (cart.length === 0) {
    return (
      <div className="checkout-empty">
        <h2>🛒 Корзина пуста</h2>
        <p>Добавьте товары для оформления заказа</p>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <div className="checkout-header">
        <h2>📝 Оформление заказа</h2>
        <button className="checkout-close" onClick={onClose}>✖</button>
      </div>

      <div className="checkout-grid">
        <form className="checkout-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>Имя *</label>
              <input type="text" name="first_name" value={formData.first_name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Фамилия *</label>
              <input type="text" name="last_name" value={formData.last_name} onChange={handleChange} required />
            </div>
          </div>

          <div className="form-group">
            <label>Email *</label>
            <input type="email" name="email" value={formData.email} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label>Телефон *</label>
            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required placeholder="+375 XX XXX-XX-XX" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Город *</label>
              <input type="text" name="city" value={formData.city} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Индекс</label>
              <input type="text" name="postal_code" value={formData.postal_code} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Адрес доставки *</label>
            <textarea name="address" value={formData.address} onChange={handleChange} required rows="3" placeholder="Улица, дом, квартира" />
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Оформляем...' : '✅ Оформить заказ'}
          </button>
        </form>

        <div className="checkout-summary">
          <h3>🛒 Ваш заказ</h3>
          <div className="checkout-items">
            {cartItems.map((item, idx) => (
              <div key={idx} className="checkout-item">
                <span>{item.name} x {item.quantity}</span>
                <span>{((item.discount_price || item.price) * item.quantity).toFixed(2)} BYN</span>
              </div>
            ))}
          </div>
          <div className="checkout-total">
            <strong>Итого:</strong>
            <strong>{total.toFixed(2)} BYN</strong>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout
