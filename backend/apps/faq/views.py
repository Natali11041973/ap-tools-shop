from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.response import Response
from .models import FAQ
from .serializers import FAQSerializer
from rest_framework import status
from .models import UserQuestion
from .serializers import UserQuestionSerializer
from django.core.mail import send_mail
from django.conf import settings

@api_view(['GET'])
@permission_classes([AllowAny])
def faq_list(request):
    """Получение списка FAQ"""
    faqs = FAQ.objects.filter(is_active=True).order_by('order')
    serializer = FAQSerializer(faqs, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([AllowAny])
def ask_question(request):
    """Отправка вопроса от пользователя"""
    serializer = UserQuestionSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response({'message': 'Ваш вопрос отправлен! Мы ответим вам на email.'},
                       status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_answer_email(request, question_id):
    """Отправка ответа пользователю на email"""
    try:
        question = UserQuestion.objects.get(id=question_id)
        answer = request.data.get('answer')

        if answer:
            question.answer = answer
            question.is_answered = True
            question.save()

            # Отправляем email
            send_mail(
                subject='Ответ на ваш вопрос | AP Tools Shop',
                message=f'''
Здравствуйте, {question.name}!

Вы спрашивали: "{question.question}"

Наш ответ: {answer}

С уважением,
Команда AP Tools Shop
''',
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[question.email],
                fail_silently=False,
            )

            return Response({'message': 'Ответ отправлен на email'})
        else:
            return Response({'error': 'Введите ответ'}, status=400)

    except UserQuestion.DoesNotExist:
        return Response({'error': 'Вопрос не найден'}, status=404)

    print(f"📧 Отправка письма на {question.email}")
    send_mail(...)
    print("✅ Письмо отправлено")


@api_view(['GET'])
@permission_classes([AllowAny])
def answered_user_questions(request):
    """Получение отвеченных вопросов пользователей для отображения на сайте"""
    questions = UserQuestion.objects.filter(is_answered=True, answer__isnull=False).exclude(answer='').order_by('-created_at')[:20]
    serializer = UserQuestionSerializer(questions, many=True)
    return Response(serializer.data)