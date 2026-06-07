import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from apps.shop.models import Category, Product

# Создаём категории
categories = {}
for cat_name in ['Автоэмали', 'Автохимия', 'Инструменты', 'Краски и эмали']:
    cat, created = Category.objects.get_or_create(
        name=cat_name,
        defaults={'slug': cat_name.lower().replace(' ', '-')}
    )
    categories[cat_name] = cat
    print(f'Категория "{cat_name}": {"создана" if created else "уже существует"}')

# ВСЕ товары из твоего frontend/src/products.js
products_data = [
    {"name": "Глянцевая эмаль \"High Gloss Blue\"", "category": "Автоэмали", "price": 39.00, "discount_price": 37.00, "stock": 1, "is_new": False, "is_bestseller": False},
    {"name": "Глянцевая эмаль \"High Gloss Black\"", "category": "Автоэмали", "price": 38.00, "discount_price": 36.00, "stock": 28, "is_new": False, "is_bestseller": False},
    {"name": "Базовая эмаль \"Base Coat Red\"", "category": "Автоэмали", "price": 53.00, "discount_price": 51.00, "stock": 15, "is_new": False, "is_bestseller": True},
    {"name": "Базовая эмаль \"Base Coat White\"", "category": "Автоэмали", "price": 41.00, "discount_price": 40.00, "stock": 18, "is_new": False, "is_bestseller": False},
    {"name": "Базовая эмаль \"Base Coat Black\"", "category": "Автоэмали", "price": 42.00, "discount_price": 40.00, "stock": 20, "is_new": False, "is_bestseller": True},
    {"name": "Краска для пластика \"Plastic Primer\"", "category": "Автоэмали", "price": 14.00, "discount_price": 19.00, "stock": 35, "is_new": True, "is_bestseller": False},
    {"name": "Антигравийная краска", "category": "Автоэмали", "price": 22.00, "discount_price": 21.00, "stock": 25, "is_new": False, "is_bestseller": False},
    {"name": "Краска для дисков \"Wheel Paint\"", "category": "Автоэмали", "price": 26.00, "discount_price": 21.00, "stock": 30, "is_new": False, "is_bestseller": False},
    {"name": "Термостойкая краска \"High Temp\"", "category": "Автоэмали", "price": 25.00, "discount_price": 24.00, "stock": 25, "is_new": False, "is_bestseller": False},
    {"name": "Аэрозольная краска \"Metallic Silver\"", "category": "Автоэмали", "price": 19.00, "discount_price": 18.50, "stock": 45, "is_new": False, "is_bestseller": False},
    {"name": "Аэрозольная краска \"Matte Black\"", "category": "Автоэмали", "price": 13.00, "discount_price": 12.00, "stock": 50, "is_new": False, "is_bestseller": True},
    {"name": "Аэрозольная краска \"Gloss Red\"", "category": "Автоэмали", "price": 16.50, "discount_price": 16.00, "stock": 55, "is_new": False, "is_bestseller": False},
    {"name": "Аэрозольная краска \"Gloss White\"", "category": "Автоэмали", "price": 16.00, "discount_price": 15.50, "stock": 58, "is_new": False, "is_bestseller": False},
    {"name": "Аэрозольная краска \"Gloss Black\"", "category": "Автоэмали", "price": 16.00, "discount_price": 15.50, "stock": 60, "is_new": False, "is_bestseller": False},
    {"name": "Матовая эмаль \"Matte Green\"", "category": "Автоэмали", "price": 46.00, "discount_price": 45.00, "stock": 15, "is_new": True, "is_bestseller": False},
    {"name": "Матовая эмаль \"Matte Grey\"", "category": "Автоэмали", "price": 44.00, "discount_price": 43.00, "stock": 18, "is_new": True, "is_bestseller": False},
    {"name": "Матовая эмаль \"Matte Black\"", "category": "Автоэмали", "price": 45.00, "discount_price": 44.00, "stock": 20, "is_new": True, "is_bestseller": False},
    {"name": "Перламутр \"Golden Sand\"", "category": "Автоэмали", "price": 68.00, "discount_price": 67.00, "stock": 8, "is_new": False, "is_bestseller": False},
    {"name": "Перламутр \"Deep Black\"", "category": "Автоэмали", "price": 63.00, "discount_price": 62.00, "stock": 10, "is_new": False, "is_bestseller": False},
    {"name": "Перламутр \"Pearl White\"", "category": "Автоэмали", "price": 65.00, "discount_price": 63.00, "stock": 12, "is_new": False, "is_bestseller": True},
    {"name": "Металлик \"Burgundy Red\"", "category": "Автоэмали", "price": 52.00, "discount_price": 51.00, "stock": 15, "is_new": False, "is_bestseller": False},
    {"name": "Металлик \"Gunmetal Grey\"", "category": "Автоэмали", "price": 50.00, "discount_price": 49.00, "stock": 22, "is_new": False, "is_bestseller": False},
    {"name": "Металлик \"Midnight Blue\"", "category": "Автоэмали", "price": 62.00, "discount_price": 61.00, "stock": 18, "is_new": False, "is_bestseller": True},
    {"name": "Металлик \"Silver Star\"", "category": "Автоэмали", "price": 49.00, "discount_price": 48.00, "stock": 20, "is_new": False, "is_bestseller": False},
    {"name": "Алкидная эмаль \"Racing Red\"", "category": "Автоэмали", "price": 29.00, "discount_price": 28.00, "stock": 28, "is_new": False, "is_bestseller": False},
    {"name": "Алкидная эмаль \"Pure White\"", "category": "Автоэмали", "price": 27.00, "discount_price": 26.00, "stock": 32, "is_new": False, "is_bestseller": False},
    {"name": "Алкидная эмаль \"Classic Black\"", "category": "Автоэмали", "price": 35.00, "discount_price": 34.00, "stock": 35, "is_new": False, "is_bestseller": False},
    {"name": "Акриловая эмаль \"Ocean Blue\"", "category": "Автоэмали", "price": 37.00, "discount_price": 35.00, "stock": 22, "is_new": False, "is_bestseller": False},
    {"name": "Акриловая эмаль \"Signal Red\"", "category": "Автоэмали", "price": 36.00, "discount_price": 34.00, "stock": 25, "is_new": False, "is_bestseller": False},
    {"name": "Акриловая эмаль \"Arctic White\"", "category": "Автоэмали", "price": 34.00, "discount_price": 33.00, "stock": 28, "is_new": False, "is_bestseller": False},
    {"name": "Акриловая эмаль \"Jet Black\"", "category": "Автоэмали", "price": 41.00, "discount_price": 42.00, "stock": 30, "is_new": False, "is_bestseller": False},
    {"name": "Спрей для замков", "category": "Автохимия", "price": 4.00, "discount_price": 6.20, "stock": 55, "is_new": False, "is_bestseller": False},
    {"name": "Жидкость охлаждающая G12", "category": "Автохимия", "price": 8.50, "discount_price": 8.00, "stock": 25, "is_new": False, "is_bestseller": False},
    {"name": "Пена для шин и дисков", "category": "Автохимия", "price": 6.20, "discount_price": 8.80, "stock": 500, "is_new": False, "is_bestseller": True},
    {"name": "Стеклоомыватель (-30°C)", "category": "Автохимия", "price": 12.00, "discount_price": 11.00, "stock": 500, "is_new": False, "is_bestseller": True},
    {"name": "Противоскрип для салона", "category": "Автохимия", "price": 4.50, "discount_price": 6.90, "stock": 30, "is_new": False, "is_bestseller": False},
    {"name": "Быстрая смазка WD-40", "category": "Автохимия", "price": 7.20, "discount_price": 9.90, "stock": 60, "is_new": False, "is_bestseller": True},
    {"name": "Автошампунь Active", "category": "Автохимия", "price": 8.90, "discount_price": 12.00, "stock": 50, "is_new": False, "is_bestseller": False},
    {"name": "Антисиликон", "category": "Автохимия", "price": 9.80, "discount_price": 12.90, "stock": 25, "is_new": False, "is_bestseller": False},
    {"name": "Жидкость для снятия герметика", "category": "Автохимия", "price": 5.20, "discount_price": 7.50, "stock": 35, "is_new": False, "is_bestseller": False},
    {"name": "Очиститель тормозов", "category": "Автохимия", "price": 6.50, "discount_price": 8.90, "stock": 40, "is_new": False, "is_bestseller": False},
    {"name": "Трещотка 1/2", "category": "Инструменты", "price": 28.00, "discount_price": 35.00, "stock": 20, "is_new": False, "is_bestseller": False},
    {"name": "Набор головок 46 пр", "category": "Инструменты", "price": 145.00, "discount_price": 169.00, "stock": 10, "is_new": False, "is_bestseller": True},
    {"name": "Набор отвёрток 71 шт", "category": "Инструменты", "price": 22.00, "discount_price": 28.00, "stock": 30, "is_new": False, "is_bestseller": False},
    {"name": "Молоток с резиновой ручкой", "category": "Инструменты", "price": 12.00, "discount_price": 15.00, "stock": 25, "is_new": False, "is_bestseller": False},
    {"name": "Съёмник стопорных колец", "category": "Инструменты", "price": 15.00, "discount_price": 19.00, "stock": 18, "is_new": False, "is_bestseller": False},
    {"name": "Динамометрический ключ", "category": "Инструменты", "price": 55.00, "discount_price": 69.00, "stock": 12, "is_new": False, "is_bestseller": False},
    {"name": "Алкидная автоэмаль Vika", "category": "Краски и эмали", "price": 14.00, "discount_price": 12.00, "stock": 1, "is_new": False, "is_bestseller": False},
    {"name": "Алкидная автоэмаль Autolak", "category": "Краски и эмали", "price": 15.00, "discount_price": 12.00, "stock": 1, "is_new": False, "is_bestseller": False},
    {"name": "Домкрат гидравлический, 5т", "category": "Инструменты", "price": 58.00, "discount_price": 53.50, "stock": 1, "is_new": False, "is_bestseller": False},
    {"name": "набор ключей", "category": "Инструменты", "price": 185.00, "discount_price": 178.00, "stock": 1, "is_new": False, "is_bestseller": False},
    {"name": "Грунтовка", "category": "Краски и эмали", "price": 15.00, "discount_price": 13.50, "stock": 100, "is_new": False, "is_bestseller": False},
    {"name": "Акриловая краска", "category": "Краски и эмали", "price": 25.00, "discount_price": 23.50, "stock": 50, "is_new": False, "is_bestseller": False},
]

# Импорт товаров
count = 0
for item in products_data:
    # Генерируем slug из названия
    slug = item['name'].lower().replace(' ', '-').replace('"', '').replace('\\', '')[:190]
    
    product, created = Product.objects.get_or_create(
        name=item['name'],
        defaults={
            'category': categories[item['category']],
            'slug': slug,
            'price': item['price'],
            'discount_price': item['discount_price'] if item['discount_price'] != item['price'] else None,
            'stock': item['stock'],
            'available': True,
            'is_new': item['is_new'],
            'is_bestseller': item['is_bestseller'],
        }
    )
    if created:
        count += 1
        print(f'✅ Добавлен: {product.name}')
    else:
        print(f'🔄 Уже существует: {product.name}')

print(f'\n🎉 Готово! Добавлено {count} новых товаров. Всего товаров в базе: {Product.objects.count()}')