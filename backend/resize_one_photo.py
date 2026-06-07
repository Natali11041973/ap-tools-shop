from PIL import Image
import os

# Укажи правильный путь к фото
photo_path = r'C:\Users\User\PycharmProjects\pythonProject20\pythonProject\ap_tools_shop\backend\media\products\47511216.jpg'

# Открываем фото
img = Image.open(photo_path)
print(f'Размер до: {img.size}')

# Уменьшаем
img.thumbnail((300, 300))

# Сохраняем
img.save(photo_path, optimize=True, quality=85)
print(f'Размер после: {img.size}')
print('Готово!')