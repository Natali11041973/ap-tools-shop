import { useState, useEffect } from 'react'

function FAQPage() {
  const [faqs, setFaqs] = useState([])
  const [userQuestions, setUserQuestions] = useState([])
  const [loading, setLoading] = useState(true)
  const [openIndex, setOpenIndex] = useState(null)
  const [openUserIndex, setOpenUserIndex] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    question: ''
  })
  const [formStatus, setFormStatus] = useState(null)

  useEffect(() => {
    // Загружаем стандартные FAQ
    fetch('http://127.0.0.1:8000/api/faq/')
      .then(res => res.json())
      .then(data => {
        setFaqs(data)
      })
      .catch(err => console.error('Ошибка загрузки FAQ:', err))

    // Загружаем отвеченные вопросы пользователей
    fetch('http://127.0.0.1:8000/api/faq/answered/')
      .then(res => res.json())
      .then(data => {
        setUserQuestions(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Ошибка загрузки вопросов пользователей:', err)
        setLoading(false)
      })
  }, [])

  const toggleAnswer = (index) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  const toggleUserAnswer = (index) => {
    setOpenUserIndex(openUserIndex === index ? null : index)
  }

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormStatus('loading')

    try {
      const response = await fetch('http://127.0.0.1:8000/api/faq/ask/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (response.ok) {
        setFormStatus('success')
        setFormData({ name: '', email: '', question: '' })
        setTimeout(() => {
          setShowForm(false)
          setFormStatus(null)
        }, 3000)
      } else {
        setFormStatus('error')
      }
    } catch (error) {
      console.error('Ошибка:', error)
      setFormStatus('error')
    }
  }

  if (loading) {
    return (
      <div className="faq-loading">
        <div className="spinner"></div>
        <p>Загрузка вопросов...</p>
      </div>
    )
  }

  return (
    <div className="faq-page">
      <div className="faq-header">
        <h2>❓ Часто задаваемые вопросы</h2>
        <button className="ask-btn" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✖ Закрыть' : '📝 Задать вопрос'}
        </button>
      </div>
      <p className="faq-subtitle">Ответы на популярные вопросы о нашем магазине</p>

      {showForm && (
        <div className="ask-form">
          <h3>📧 Задать вопрос</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <input
                type="text"
                name="name"
                placeholder="Ваше имя *"
                value={formData.name}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <input
                type="email"
                name="email"
                placeholder="Ваш email *"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="form-group">
              <textarea
                name="question"
                placeholder="Ваш вопрос *"
                value={formData.question}
                onChange={handleInputChange}
                rows="4"
                required
              />
            </div>
            <button type="submit" disabled={formStatus === 'loading'}>
              {formStatus === 'loading' ? 'Отправка...' : '✉️ Отправить вопрос'}
            </button>
            {formStatus === 'success' && (
              <div className="success-message">✅ Спасибо! Мы ответим вам на email.</div>
            )}
            {formStatus === 'error' && (
              <div className="error-message">❌ Ошибка. Попробуйте позже.</div>
            )}
          </form>
        </div>
      )}

      {/* Стандартные FAQ */}
      {faqs.length > 0 && (
        <>
          <h3 className="section-title">📌 Стандартные вопросы</h3>
          <div className="faq-list">
            {faqs.map((faq, index) => (
              <div key={faq.id} className="faq-item">
                <div
                  className={`faq-question ${openIndex === index ? 'active' : ''}`}
                  onClick={() => toggleAnswer(index)}
                >
                  <span className="faq-icon">{openIndex === index ? '▼' : '▶'}</span>
                  <span className="faq-question-text">{faq.question}</span>
                </div>
                {openIndex === index && (
                  <div className="faq-answer">
                    <p>{faq.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {/* Отвеченные вопросы пользователей */}
      {userQuestions.length > 0 && (
        <>
          <h3 className="section-title">💬 Вопросы наших покупателей</h3>
          <div className="faq-list user-questions">
            {userQuestions.map((item, index) => (
              <div key={item.id} className="faq-item user-item">
                <div
                  className={`faq-question ${openUserIndex === index ? 'active' : ''}`}
                  onClick={() => toggleUserAnswer(index)}
                >
                  <span className="faq-icon">{openUserIndex === index ? '▼' : '▶'}</span>
                  <span className="faq-question-text">
                    <span className="user-name">👤 {item.name}:</span> {item.question}
                  </span>
                </div>
                {openUserIndex === index && (
                  <div className="faq-answer">
                    <p><strong>Ответ администратора:</strong> {item.answer}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export default FAQPage
