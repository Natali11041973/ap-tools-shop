from django.contrib import admin
from .models import FAQ
from .models import UserQuestion


@admin.register(FAQ)
class FAQAdmin(admin.ModelAdmin):
    list_display = ['question', 'order', 'is_active', 'created_at']
    list_filter = ['is_active']
    search_fields = ['question', 'answer']
    list_editable = ['order', 'is_active']


@admin.register(UserQuestion)
class UserQuestionAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'question_preview', 'is_answered', 'created_at']
    list_filter = ['is_answered', 'created_at']
    search_fields = ['name', 'email', 'question']
    list_editable = ['is_answered']

    def question_preview(self, obj):
        return obj.question[:50] + '...' if len(obj.question) > 50 else obj.question

    question_preview.short_description = 'Вопрос'

