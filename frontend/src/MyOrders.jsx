import { useState, useEffect } from 'react'

function MyOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Получаем заказы текущего пользователя
    fetch('http://127.0.0.1:8000/api/orders/my/', {
      credentials: 'include'  // для передачи сессии
    })
      .then(res => {
        if (res.status === 401) {
          throw new Error('Не авторизован')
        }
        return res.json()
      })
      .then(data => {
        setOrders(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Ошибка загрузки заказов:', err)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return <div className="loading-orders">Загрузка заказов...</div>
  }

  if (orders.length === 0) {
    return (
      <div className="empty-orders">
        <p>📦 У вас пока нет заказов</p>
        <button
          className="continue-shopping"
          onClick={() => window.location.href = '/catalog'}
        >
          Перейти в каталог
        </button>
      </div>
    )
  }

  // Статусы заказов с эмодзи
  const getStatusDisplay = (status) => {
    switch(status) {
      case 'pending': return '🆕 Ожидает обработки'
      case 'processing': return '🔄 В обработке'
      case 'shipped': return '📦 Отправлен'
      case 'delivered': return '✅ Доставлен'
      case 'cancelled': return '❌ Отменён'
      default: return status
    }
  }

  return (
    <div className="my-orders">
      <h3>📋 История заказов</h3>
      <div className="orders-list">
        {orders.map(order => (
          <div key={order.id} className="order-card">
            <div className="order-header">
              <div>
                <strong>Заказ #{order.id}</strong>
                <span className="order-date">
                  {new Date(order.created_at).toLocaleDateString('ru-RU')}
                </span>
              </div>
              <span className={`order-status status-${order.status}`}>
                {getStatusDisplay(order.status)}
              </span>
            </div>

            <div className="order-items">
              {order.items && order.items.map((item, idx) => (
                <div key={idx} className="order-item">
                  <span>{item.product?.name || item.name}</span>
                  <span>
                    {item.quantity} шт. × {item.price} BYN = {item.quantity * item.price} BYN
                  </span>
                </div>
              ))}
            </div>

            <div className="order-footer">
              <div className="order-address">
                📍 {order.city}, {order.address}
              </div>
              <div className="order-total">
                <strong>Итого: {order.total_price} BYN</strong>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default MyOrders