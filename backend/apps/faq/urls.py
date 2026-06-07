from django.urls import path
from . import views

urlpatterns = [
    path('', views.faq_list, name='faq_list'),
    path('ask/', views.ask_question, name='ask_question'),
    path('answer/<int:question_id>/', views.send_answer_email, name='send_answer'),
    path('answered/', views.answered_user_questions, name='answered_questions'),
]