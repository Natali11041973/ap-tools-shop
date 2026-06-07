/**
 * Оптимизация и изменение размера изображения перед загрузкой
 * @param {File} file - исходный файл
 * @param {Object} options - настройки
 * @returns {Promise<File>} - оптимизированный файл
 */
export const optimizeImage = (file, options = {}) => {
  return new Promise((resolve, reject) => {
    const {
      maxWidth = 500,
      maxHeight = 500,
      quality = 0.85,
      format = 'webp'
    } = options

    if (!file.type.startsWith('image/')) {
      reject(new Error('Файл должен быть изображением'))
      return
    }

    const img = new Image()
    const reader = new FileReader()

    reader.onload = (e) => {
      img.src = e.target.result
    }

    img.onload = () => {
      let width = img.width
      let height = img.height

      if (width > maxWidth) {
        height = (height * maxWidth) / width
        width = maxWidth
      }
      if (height > maxHeight) {
        width = (width * maxHeight) / height
        height = maxHeight
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0, width, height)

      let mimeType = `image/${format}`
      if (format === 'jpg') mimeType = 'image/jpeg'

      canvas.toBlob(
        (blob) => {
          const optimizedFile = new File([blob], file.name.replace(/\.[^/.]+$/, `.${format}`), {
            type: mimeType,
            lastModified: Date.now()
          })
          resolve(optimizedFile)
        },
        mimeType,
        quality
      )
    }

    img.onerror = () => {
      reject(new Error('Не удалось загрузить изображение'))
    }

    reader.readAsDataURL(file)
  })
}

/**
 * Получение URL для отображения фото с сервера
 * @param {string} imagePath - путь к фото из API
 * @returns {string} - полный URL
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return PLACEHOLDER_IMAGE
  if (imagePath.startsWith('http')) return imagePath
  if (imagePath.startsWith('/media/')) return `http://127.0.0.1:8000${imagePath}`
  return `http://127.0.0.1:8000/media/${imagePath}`
}

/**
 * Плейсхолдер для отсутствующего фото
 */
export const PLACEHOLDER_IMAGE = 'https://via.placeholder.com/500x500?text=No+Image'

/**
 * Получение фото с fallback
 */
export const getImageWithFallback = (imagePath) => {
  return imagePath ? getImageUrl(imagePath) : PLACEHOLDER_IMAGE
}