from django.shortcuts import render


def home(request):
    books = [
        {"title": "Малкият принц", "author": "Антоан дьо Сент-Екзюпери", "price": 18.90, "category": "Класика", "cover": "blue", "badge": "Бестселър", "rating": "4.9"},
        {"title": "Алхимикът", "author": "Пауло Коелю", "price": 21.50, "category": "Роман", "cover": "gold", "badge": "Топ оферта", "rating": "4.8"},
        {"title": "1984", "author": "Джордж Оруел", "price": 16.90, "category": "Класика", "cover": "red", "badge": "", "rating": "4.7"},
        {"title": "Животът е кратък", "author": "Ели Фрей", "price": 24.90, "category": "Белетристика", "cover": "pink", "badge": "Новo", "rating": "4.6"},
        {"title": "Нощна библиотека", "author": "Мат Хейг", "price": 19.90, "category": "Фентъзи", "cover": "green", "badge": "", "rating": "4.8"},
        {"title": "Атлант разтърси рамене", "author": "Айн Ранд", "price": 28.50, "category": "Философия", "cover": "purple", "badge": "Популярна", "rating": "4.5"},
    ]
    return render(request, "bookstore/home.html", {"books": books})

# Create your views here.
