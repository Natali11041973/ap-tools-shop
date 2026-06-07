import os
import requests
from dotenv import load_dotenv

load_dotenv()

TELEGRAM_TOKEN = os.getenv('TELEGRAM_TOKEN')
TELEGRAM_CHAT_ID = os.getenv('TELEGRAM_CHAT_ID')


def send_telegram_notification(order):
    """Отправка уведомления о новом заказе в Telegram"""

    if not TELEGRAM_TOKEN or not TELEGRAM_CHAT_ID:
        print("⚠️ Telegram не настроен: проверьте .env файл")
        return False

    # Собираем товары
    items_text = ""
    for item in order.items.all():
        items_text += f"• {item.product.name} - {item.quantity} шт. × {item.price} BYN = {item.get_cost()} BYN\n"

    message = f"""
🆕 **НОВЫЙ ЗАКАЗ #{order.id}**

👤 **Клиент:** {order.first_name} {order.last_name}
📧 **Email:** {order.email}
📱 **Телефон:** {order.phone}
📍 **Адрес:** {order.city}, {order.address}

📦 **Товары:**
{items_text}
💰 **Итого:** {order.total_price} BYN
📅 **Дата:** {order.created_at.strftime('%d.%m.%Y %H:%M')}
    """

    url = f"https://api.telegram.org/bot{TELEGRAM_TOKEN}/sendMessage"
    payload = {
        'chat_id': TELEGRAM_CHAT_ID,
        'text': message,
        'parse_mode': 'Markdown'
    }

    try:
        response = requests.post(url, json=payload)
        if response.ok:
            print(f"✅ Уведомление о заказе #{order.id} отправлено в Telegram")
        else:
            print(f"❌ Ошибка: {response.text}")
        return response.ok
    except Exception as e:
        print(f'❌ Ошибка отправки в Telegram: {e}')
        return False