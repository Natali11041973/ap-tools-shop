import { useState } from 'react'
import { optimizeImage, getImageUrl, PLACEHOLDER_IMAGE } from './utils/imageUtils'

function AvatarUpload({ currentAvatar, onUpload }) {
  const [preview, setPreview] = useState(currentAvatar ? getImageUrl(currentAvatar) : null)
  const [uploading, setUploading] = useState(false)

  const handleFileChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setUploading(true)

    try {
      // Оптимизируем фото перед загрузкой
      const optimizedFile = await optimizeImage(file, {
        maxWidth: 200,
        maxHeight: 200,
        quality: 0.85,
        format: 'webp'
      })

      // Создаём предпросмотр
      const previewUrl = URL.createObjectURL(optimizedFile)
      setPreview(previewUrl)

      // Отправляем на сервер
      const formData = new FormData()
      formData.append('avatar', optimizedFile)

      const response = await fetch('http://127.0.0.1:8000/api/auth/avatar/', {
        method: 'POST',
        headers: {
          'Authorization': `Token ${localStorage.getItem('auth_token')}`
        },
        body: formData
      })

      if (response.ok) {
        const data = await response.json()
        onUpload(data.avatar_url)
        alert('✅ Аватар успешно обновлён!')
      } else {
        alert('❌ Ошибка загрузки аватара')
      }
    } catch (error) {
      console.error('Ошибка:', error)
      alert('❌ Ошибка при обработке изображения')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="avatar-upload">
      <div className="avatar-preview">
        <img 
          src={preview || PLACEHOLDER_IMAGE} 
          alt="Аватар"
          style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover' }}
        />
      </div>
      <label className="upload-btn">
        {uploading ? '⏳ Загрузка...' : '📸 Выбрать фото'}
        <input 
          type="file" 
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          disabled={uploading}
          style={{ display: 'none' }}
        />
      </label>
    </div>
  )
}

export default AvatarUpload
