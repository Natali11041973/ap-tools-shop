from django.db import models

class FAQ(models.Model):
    question = models.CharField('Вопрос', max_length=255)
    answer = models.TextField('Ответ')
    order = models.PositiveIntegerField('Порядок', default=0)
    is_active = models.BooleanField('Активен', default=True)
    created_at = models.DateTimeField('Создан', auto_now_add=True)

    class Meta:
        verbose_name = 'Вопрос-ответ'
        verbose_name_plural = 'Часто задаваемые вопросы'
        ordering = ['order', 'id']

    def __str__(self):
        return self.question

class UserQuestion(models.Model):
    name = models.CharField('Имя', max_length=100)
    email = models.EmailField('Email')
    question = models.TextField('Вопрос')
    is_answered = models.BooleanField('Отвечен', default=False)
    answer = models.TextField('Ответ', blank=True)
    created_at = models.DateTimeField('Создан', auto_now_add=True)

    class Meta:
        verbose_name = 'Вопрос пользователя'
        verbose_name_plural = 'Вопросы пользователей'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.name}: {self.question[:50]}'