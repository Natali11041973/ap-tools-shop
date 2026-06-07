import { useState, useEffect } from 'react'
import Cart from './Cart'
import Checkout from './Checkout'
import { AuthProvider, useAuth } from './AuthContext'
import LoginModal from './login_modal'
import { getImageUrl, PLACEHOLDER_IMAGE, optimizeImage } from './utils/imageUtils'
import FAQPage from './FAQPage'
import ProductPage from './ProductPage'
import Slider from 'rc-slider'
import 'rc-slider/assets/index.css'
import './App.css'
import ErrorBoundary from './ErrorBoundary'


function AppContent() {
  // БЕРЁМ user ИЗ AuthContext
  const { user, logout, token } = useAuth()
  const [showLogin, setShowLogin] = useState(false)
  console.log('showLogin =', showLogin)  // ← добавить

   // Для фильтра по цене
  const [priceRange, setPriceRange] = useState([0, 500])
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState(500)

   // Для сортировки
  const [sortBy, setSortBy] = useState('default')


  // ОСТАЛЬНЫЕ state (убираем свой user)
  const [cart, setCart] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [currentPage, setCurrentPage] = useState('catalog')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [showAvailable, setShowAvailable] = useState('All')
  const [showNew, setShowNew] = useState('All')
  const [showBestseller, setShowBestseller] = useState('All')
  const [allProducts, setAllProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [categories, setCategories] = useState(['All'])
  const [showCheckout, setShowCheckout] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedProductId, setSelectedProductId] = useState(null)


  // Пагинация
  const [currentPageNum, setCurrentPageNum] = useState(1)
  const itemsPerPage = 9

  // Загрузка товаров из Django API
  useEffect(() => {
    const getAllProducts = async () => {
      let allProducts = []
      let nextUrl = 'http://127.0.0.1:8000/api/products/'

      try {
        while (nextUrl) {
          const response = await fetch(nextUrl)
          const data = await response.json()
          allProducts = [...allProducts, ...data.results]
          nextUrl = data.next
        }

        console.log('Загружено товаров:', allProducts.length)
        setAllProducts(allProducts)
        const uniqueCategories = ['All', ...new Set(allProducts.map(p => p.category_name || p.category))]
        setCategories(uniqueCategories)
        setLoading(false)
      } catch (error) {
        console.error('Ошибка загрузки товаров:', error)
        setLoading(false)
      }
    }

    getAllProducts()
  }, [])

  // Загрузка из localStorage
  useEffect(() => {
    const savedCart = localStorage.getItem('ap_cart')
    const savedWishlist = localStorage.getItem('ap_wishlist')
    if (savedCart) setCart(JSON.parse(savedCart))
    if (savedWishlist) setWishlist(JSON.parse(savedWishlist))
  }, [])

  useEffect(() => {
    localStorage.setItem('ap_cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('ap_wishlist', JSON.stringify(wishlist))
  }, [wishlist])

  useEffect(() => {
   if (allProducts.length > 0) {
     const prices = allProducts.map(p => p.discount_price || p.price)
     const min = Math.floor(Math.min(...prices))
     const max = Math.ceil(Math.max(...prices))
     setMinPrice(min)
     setMaxPrice(max)
     setPriceRange([min, max])
   }
 }, [allProducts])

  // Фильтрация товаров
  const filteredProducts = allProducts.filter(product => {
  const productPrice = product.discount_price || product.price

  // Фильтр по цене
  if (productPrice < priceRange[0] || productPrice > priceRange[1]) return false

  // Поиск
  if (searchQuery && !product.name.toLowerCase().includes(searchQuery.toLowerCase())) return false

  // Категория
  const productCategory = product.category_name || product.category
  if (selectedCategory !== 'All' && productCategory !== selectedCategory) return false

  // Доступность
  if (showAvailable === 'Yes' && !product.available) return false
  if (showAvailable === 'No' && product.available) return false

  // Новинка
  if (showNew === 'Yes' && !product.is_new) return false
  if (showNew === 'No' && product.is_new) return false

  // Хит
  if (showBestseller === 'Yes' && !product.is_bestseller) return false
  if (showBestseller === 'No' && product.is_bestseller) return false

  return true
})

  const testImageUtils = async () => {
  console.log('🧪 Тестируем утилиты для фото:')

  // Тест 1: getImageUrl
  console.log('1. getImageUrl("/media/products/test.jpg"):', getImageUrl('/media/products/test.jpg'))
  console.log('2. getImageUrl("http://test.com/photo.jpg"):', getImageUrl('http://test.com/photo.jpg'))
  console.log('3. getImageUrl(null):', getImageUrl(null))

  // Тест 2: PLACEHOLDER_IMAGE
  console.log('4. Плейсхолдер:', PLACEHOLDER_IMAGE)

  // Тест 3: Проверка фото из API
  const response = await fetch('http://127.0.0.1:8000/api/products/')
  const data = await response.json()
  const products = data.results || data
  const withPhoto = products.find(p => p.image)

  if (withPhoto) {
    console.log('5. Оригинальный путь из API:', withPhoto.image)
    console.log('6. getImageUrl результат:', getImageUrl(withPhoto.image))
  }

  alert('✅ Тест завершён! Смотри консоль (F12)')
}

  const getSortedProducts = (products) => {
    const sorted = [...products]
    switch(sortBy) {
      case 'price_asc':
        return sorted.sort((a, b) => (a.discount_price || a.price) - (b.discount_price || b.price))
      case 'price_desc':
        return sorted.sort((a, b) => (b.discount_price || b.price) - (a.discount_price || a.price))
      case 'name_asc':
        return sorted.sort((a, b) => a.name.localeCompare(b.name))
      case 'name_desc':
        return sorted.sort((a, b) => b.name.localeCompare(a.name))
      case 'newest':
        return sorted.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      case 'bestseller':
        return sorted.sort((a, b) => (b.is_bestseller ? 1 : 0) - (a.is_bestseller ? 1 : 0))
      default:
        return sorted
    }
  }



  // Пагинация
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage)
  const startIndex = (currentPageNum - 1) * itemsPerPage
  const sortedProducts = getSortedProducts(filteredProducts)
  const paginatedProducts = sortedProducts.slice(startIndex, startIndex + itemsPerPage)

  // Сброс страницы при изменении фильтров
  useEffect(() => {
    setCurrentPageNum(1)
  }, [selectedCategory, showAvailable, showNew, showBestseller, searchQuery])

  const addToCart = (product) => {
    setCart([...cart, { ...product, cartId: Date.now() }])
    alert(`✅ ${product.name} добавлен в корзину!`)
  }

  const removeFromCart = (index) => {
    const removed = cart[index]
    const newCart = [...cart]
    newCart.splice(index, 1)
    setCart(newCart)
    alert(`❌ ${removed.name} удалён из корзины`)
  }

  const clearCart = () => {
    if (confirm('Очистить всю корзину?')) {
      setCart([])
    }
  }

  const toggleWishlist = (product) => {
    if (wishlist.some(item => item.id === product.id)) {
      setWishlist(wishlist.filter(item => item.id !== product.id))
      alert(`💔 ${product.name} удалён из избранного`)
    } else {
      setWishlist([...wishlist, product])
      alert(`💙 ${product.name} добавлен в избранное`)
    }
  }

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert('Корзина пуста!')
      return
    }
    if (!user) {
      alert('🔐 Для оформления заказа необходимо войти в аккаунт!')
      setShowLogin(true)
      return
    }
    setShowCheckout(true)
  }

  const handleCheckoutClose = () => {
    setShowCheckout(false)
  }

  const cartCount = cart.length
  const wishlistCount = wishlist.length

  // Индикатор загрузки
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>Загрузка товаров из базы данных...</p>
      </div>
    )
  }

  // === СТРАНИЦЫ ===
  const AboutPage = () => (
    <div className="info-page">
      <h2>📖 О нас</h2>
      <p><strong>AP Tools Shop</strong> — Ведущий поставщик автомобильных красок, инструментов и оборудования в Беларуси.</p>
      <p>Мы работаем с 2015 года и предлагаем только качественные материалы от проверенных производителей.</p>
      <h3>Наши преимущества:</h3>
      <ul>
        <li>✅ Оригинальная продукция мировых брендов</li>
        <li>✅ Быстрая доставка по всей Беларуси</li>
        <li>✅ Консультации профессионалов по всему каталогу</li>
        <li>✅ Гарантия качества</li>
      </ul>
    </div>
  )

  const ContactsPage = () => (
    <div className="info-page">
      <h2>📞 Контакты</h2>
      <p><strong>📍 Адрес:</strong> г. Брест, ул. Гоздецкого, 20</p>
      <p><strong>📱 Телефон:</strong> +375 (29) 527-06-64 (Viber, Telegram, WhatsApp)</p>
      <p><strong>📧 Email:</strong> info@aptools.shop</p>
      <p><strong>⏰ Режим работы:</strong> Пн-Пт: 9:00-19:00, Сб: 10:00-16:00, Вс: выходной</p>
      <h3>Мы в соцсетях:</h3>
      <p>📘 Instagram | 📘 Telegram | 📘 Viber</p>
    </div>
  )

  const WishlistPage = () => (
    <div className="wishlist-page">
      <h2>💙 Избранное ({wishlistCount})</h2>
      {wishlistCount === 0 ? (
        <div className="empty-wishlist">
          <p>У вас пока нет избранных товаров</p>
          <button className="continue-shopping" onClick={() => setCurrentPage('catalog')}>
            📦 Перейти в каталог
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {wishlist.map(product => (
            <div key={product.id} className="product-card">
              {product.image && <img src={product.image} alt={product.name} className="product-image" />}
              <h3 className="product-title">{product.name}</h3>
              <p className="product-category">{product.category_name || product.category}</p>
              <div className="product-price">
                <span className="current-price">{product.discount_price || product.price} BYN</span>
              </div>
              <div className="wishlist-buttons">
                <button className="add-to-cart" onClick={() => addToCart(product)}>🛒 В корзину</button>
                <button className="remove-wishlist" onClick={() => toggleWishlist(product)}>❌ Удалить</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  const updateQuantity = (productId, newQuantity) => {
  const currentQuantity = cart.filter(item => item.id === productId).length
  const diff = newQuantity - currentQuantity

  if (diff > 0) {
    // Добавляем нужное количество
    const product = allProducts.find(p => p.id === productId)
    if (product) {
      for (let i = 0; i < diff; i++) {
        addToCart(product)
      }
    }
  } else if (diff < 0) {
    // Удаляем лишние экземпляры
    let removed = 0
    const newCart = [...cart]
    for (let i = newCart.length - 1; i >= 0 && removed < -diff; i--) {
      if (newCart[i].id === productId) {
        newCart.splice(i, 1)
        removed++
      }
    }
    setCart(newCart)
  }
}


  const ProfilePage = () => (
    <div className="info-page">
      <h2>👤 Личный кабинет</h2>
      <p><strong>Имя:</strong> {user?.username || user?.name}</p>
      <p><strong>Email:</strong> {user?.email}</p>
      <p><strong>Телефон:</strong> {user?.phone || 'Не указан'}</p>
      <button className="logout-btn" onClick={logout}>🚪 Выйти</button>
    </div>
  )

  const renderPage = () => {
  // Если выбран товар — показываем страницу товара
  if (selectedProductId) {
    return (
      <ProductPage
        productId={selectedProductId}
        addToCart={addToCart}
        toggleWishlist={toggleWishlist}
        wishlist={wishlist}
        onBack={() => setSelectedProductId(null)}
      />
    )
  }

  switch(currentPage) {
    case 'about': return <AboutPage />
    case 'contacts': return <ContactsPage />
    case 'wishlist': return <WishlistPage />
    case 'faq': return <FAQPage />
    case 'cart':
      if (showCheckout) {
        return <Checkout cart={cart} clearCart={clearCart} onClose={handleCheckoutClose} user={user} />
      }
      return <Cart cart={cart} removeFromCart={removeFromCart} clearCart={clearCart} onCheckout={handleCheckout} updateQuantity={updateQuantity}/>
    case 'profile':
      return user ? <ProfilePage /> : (
        <div className="info-page">
          <p>Пожалуйста, войдите</p>
          <button onClick={() => setShowLogin(true)} className="login-btn">Войти</button>
        </div>
      )
    case 'catalog':
    default:
      return (
        <>
          <aside className="filters">
  <h3>🔍 Фильтры</h3>

  {/* Существующие фильтры */}
  <div className="filter-group">
    <label>📂 Категория</label>
    <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
      {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
    </select>
  </div>

  <div className="filter-group">
    <label>✅ Доступен</label>
    <select value={showAvailable} onChange={(e) => setShowAvailable(e.target.value)}>
      <option value="All">Все</option><option value="Yes">Да</option><option value="No">Нет</option>
    </select>
  </div>

  <div className="filter-group">
    <label>🆕 Новинка</label>
    <select value={showNew} onChange={(e) => setShowNew(e.target.value)}>
      <option value="All">Все</option><option value="Yes">Да</option><option value="No">Нет</option>
    </select>
  </div>

  <div className="filter-group">
    <label>⭐ Хит продаж</label>
    <select value={showBestseller} onChange={(e) => setShowBestseller(e.target.value)}>
      <option value="All">Все</option><option value="Yes">Да</option><option value="No">Нет</option>
    </select>
  </div>

  {/* НОВЫЙ ФИЛЬТР ПО ЦЕНЕ */}
  <div className="filter-group">
    <label>💰 Цена: {priceRange[0]} - {priceRange[1]} BYN</label>
    <input
      type="range"
      min={minPrice}
      max={maxPrice}
      value={priceRange[0]}
      onChange={(e) => setPriceRange([parseInt(e.target.value), priceRange[1]])}
      className="price-input"
    />
    <input
      type="range"
      min={minPrice}
      max={maxPrice}
      value={priceRange[1]}
      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
      className="price-input"
    />
    <div className="price-values">
      <span>от {priceRange[0]} BYN</span>
      <span>до {priceRange[1]} BYN</span>
    </div>
  </div>

  {/* НОВАЯ СОРТИРОВКА */}
  <div className="filter-group">
    <label>📊 Сортировка</label>
    <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
      <option value="default">По умолчанию</option>
      <option value="price_asc">Цена: по возрастанию</option>
      <option value="price_desc">Цена: по убыванию</option>
      <option value="name_asc">Название: А-Я</option>
      <option value="name_desc">Название: Я-А</option>
      <option value="newest">Сначала новинки</option>
      <option value="bestseller">Сначала хиты</option>
    </select>
  </div>

  <div className="filter-stats">
    <span>📊 Найдено: {filteredProducts.length} товаров</span>
    <span>📄 Страница {currentPageNum} из {totalPages}</span>
  </div>
</aside>

          <div className="catalog-content">
            <div className="products-grid">
              {paginatedProducts.map(product => {
                const hasDiscount = product.discount_price && product.discount_price < product.price
                const displayPrice = hasDiscount ? product.discount_price : product.price
                const oldPrice = hasDiscount ? product.price : null
                const isInWishlist = wishlist.some(item => item.id === product.id)
                const productCategory = product.category_name || product.category
                return (
                  <div
                    key={product.id}
                    className="product-card"
                    onClick={() => setSelectedProductId(product.id)}
                    style={{cursor: 'pointer'}}
                  >
                    {product.image && <img src={product.image} alt={product.name} className="product-image" />}
                    <div className="card-badges">
                      {product.is_new && <span className="badge new">🆕 Новинка</span>}
                      {product.is_bestseller && <span className="badge bestseller">⭐ Хит</span>}
                    </div>
                    <button
                      className={`wishlist-btn ${isInWishlist ? 'active' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleWishlist(product)
                      }}
                    >
                      {isInWishlist ? '❤️' : '🤍'}
                    </button>
                    <h3 className="product-title">{product.name}</h3>
                    <p className="product-category">{productCategory}</p>
                    <div className="product-price">
                      {hasDiscount ? (
                        <>
                          <span className="old-price">{oldPrice} BYN</span>
                          <span className="current-price">{displayPrice} BYN</span>
                        </>
                      ) : (
                        <span className="current-price">{displayPrice} BYN</span>
                      )}
                    </div>
                    <p className="product-stock">📦 В наличии: {product.stock} шт.</p>
                    <button
                      className="add-to-cart"
                      onClick={(e) => {
                        e.stopPropagation()
                        addToCart(product)
                      }}
                    >
                      🛒 В корзину
                    </button>
                  </div>
                )
              })}
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button className="page-btn" onClick={() => setCurrentPageNum(p => Math.max(1, p - 1))} disabled={currentPageNum === 1}>◀ Назад</button>
                <span className="page-info">{currentPageNum} / {totalPages}</span>
                <button className="page-btn" onClick={() => setCurrentPageNum(p => Math.min(totalPages, p + 1))} disabled={currentPageNum === totalPages}>Вперед ▶</button>
              </div>
            )}
          </div>
        </>
      )
  }
}


  return (
    <div className="app">
      <header className="header">
        <div className="header-content">
          <div className="header-top">
            <h1 className="logo" onClick={() => setCurrentPage('catalog')} style={{cursor: 'pointer'}}>🔧 AP Tools Shop</h1>
            <div className="header-icons">
              {user ? (
                <>
                  <button className="icon-btn" onClick={() => setCurrentPage('profile')}>👤 {user.username || user.name}</button>
                  <button className="icon-btn" onClick={logout}>🚪</button>
                </>
              ) : (
                <>
                  <button className="icon-btn login-icon" onClick={() => {
                    console.log('Кнопка нажата!')
                    setShowLogin(true)
                  }}>
                    🔐 Вход
                  </button>
                  <button className="test-utils-btn" onClick={testImageUtils}>
                     🧪 Тест утилиты
                  </button>
                </>
              )}
            </div>
          </div>
          <p className="header-subtitle">Автомобильные краски, инструменты, оборудование — всё для вашего авто, и не только авто</p>
          <nav className="header-nav">
            <button className={`nav-btn ${currentPage === 'catalog' ? 'active' : ''}`} onClick={() => setCurrentPage('catalog')}>📦 Каталог</button>
            <button className={`nav-btn ${currentPage === 'wishlist' ? 'active' : ''}`} onClick={() => setCurrentPage('wishlist')}>💙 Избранное ({wishlistCount})</button>
            <button className={`nav-btn ${currentPage === 'cart' ? 'active' : ''}`} onClick={() => setCurrentPage('cart')}>🛒 Корзина ({cartCount})</button>
            <button className={`nav-btn ${currentPage === 'about' ? 'active' : ''}`} onClick={() => setCurrentPage('about')}>📖 О нас</button>
            <button className={`nav-btn ${currentPage === 'contacts' ? 'active' : ''}`} onClick={() => setCurrentPage('contacts')}>📞 Контакты</button>
            <button className={`nav-btn faq-btn ${currentPage === 'faq' ? 'active' : ''}`} onClick={() => setCurrentPage('faq')}>
              ❓ FAQ
            </button>
          </nav>
          <div className="search-container">
            <input type="text" placeholder="🔍 Поиск товаров..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="search-input" />
          </div>
        </div>
      </header>

      <main className="main">{renderPage()}</main>

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-section">
            <h3>🔧 AP Tools Shop</h3>
            <p>Автомобильные краски, инструменты, оборудование — всё для вашего авто, и не только авто</p>
          </div>
          <div className="footer-section">
            <h4>📞 Контакты</h4>
            <p>📱 +375 (29) 527-06-64</p>
            <p>📧 info@aptools.shop</p>
            <p>📍 г. Брест, ул. Гоздецкого, 20</p>
          </div>
          <div className="footer-section">
            <h4>⏰ Режим работы</h4>
            <p>Пн-Пт: 9:00 - 19:00</p>
            <p>Сб: 10:00 - 16:00</p>
            <p>Вс: выходной</p>
          </div>
          <div className="footer-section">
            <h4>📱 Мы в соцсетях</h4>
            <p>📘 Instagram | 📘 Telegram | 📘 Viber</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} AP Tools Shop. Все права защищены.</p>
        </div>
      </footer>

      {showLogin && <LoginModal onClose={() => setShowLogin(false)} />}
    </div>
  )
}

// ГЛАВНЫЙ ЭКСПОРТ С AuthProvider
export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}