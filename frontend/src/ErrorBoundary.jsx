import React from 'react'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('❌ Ошибка:', error)
    console.error('📍 Место ошибки:', errorInfo)
    this.setState({ errorInfo })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary" style={{ padding: '2rem', background: '#ffe0e0', margin: '2rem', borderRadius: '12px' }}>
          <h2 style={{ color: '#c82333' }}>❌ Ошибка в приложении</h2>
          <details style={{ whiteSpace: 'pre-wrap', marginTop: '1rem' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>Показать подробности</summary>
            <p style={{ marginTop: '1rem', color: '#666' }}>{this.state.error && this.state.error.toString()}</p>
            <pre style={{ background: '#f0f0f0', padding: '1rem', borderRadius: '8px', overflow: 'auto' }}>
              {this.state.errorInfo && this.state.errorInfo.componentStack}
            </pre>
          </details>
          <button
            onClick={() => window.location.reload()}
            style={{ marginTop: '1rem', background: '#e94560', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer' }}
          >
            🔄 Перезагрузить страницу
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

export default ErrorBoundary