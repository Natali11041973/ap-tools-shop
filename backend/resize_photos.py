import os
import django
from PIL import Image
from django.conf import settings

# Настройка Django окружения
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from apps.shop.models import Product


def resize_uploaded_photos():
    """Уменьшает все уже загруженные фото товаров"""

    # Путь к папке с медиафайлами
    media_root = settings.MEDIA_ROOT
    products_folder = os.path.join(media_root, 'products')

    if not os.path.exists(products_folder):
        print(f'Папка {products_folder} не найдена')
        return

    count = 0
    errors = 0

    for filename in os.listdir(products_folder):
        if filename.lower().endswith(('.jpg', '.jpeg', '.png', '.webp', '.gif')):
            filepath = os.path.join(products_folder, filename)

            try:
                # Открываем изображение
                img = Image.open(filepath)

                # Получаем размеры до сжатия
                original_size = os.path.getsize(filepath) / 1024  # в KB
                original_dimensions = img.size

                # Уменьшаем (максимальная сторона 500px)
                img.thumbnail((500, 500), Image.Resampling.LANCZOS)

                # Сохраняем с оптимизацией
                img.save(filepath, optimize=True, quality=85)

                # Размер после сжатия
                new_size = os.path.getsize(filepath) / 1024  # в KB

                print(
                    f'✅ {filename}: {original_dimensions[0]}x{original_dimensions[1]} → {img.size[0]}x{img.size[1]}, {original_size:.1f}KB → {new_size:.1f}KB')
                count += 1

            except Exception as e:
                print(f'❌ Ошибка {filename}: {e}')
                errors += 1

    print(f'\n🎉 Готово! Обработано {count} фото. Ошибок: {errors}')


def resize_all_product_images():
    """Альтернативный способ: обрабатываем фото через модели Django"""

    products = Product.objects.exclude(image='')
    count = 0

    for product in products:
        if product.image and os.path.exists(product.image.path):
            try:
                img = Image.open(product.image.path)
                original_size = os.path.getsize(product.image.path) / 1024

                # Уменьшаем
                img.thumbnail((300, 300), Image.Resampling.LANCZOS)
                img.save(product.image.path, optimize=True, quality=50)

                new_size = os.path.getsize(product.image.path) / 1024
                print(f'✅ {product.name}: {original_size:.1f}KB → {new_size:.1f}KB')
                count += 1

            except Exception as e:
                print(f'❌ {product.name}: {e}')

    print(f'\n🎉 Обработано {count} товаров')


if __name__ == '__main__':
    print('🔧 Запуск скрипта уменьшения фото...')
    print('Вариант 1: уменьшаем все фото в папке media/products/')
    resize_uploaded_photos()

    print('\n' + '=' * 50 + '\n')

    print('Вариант 2: уменьшаем фото только у товаров в базе')
    resize_all_product_images()