### Сайт Анонсер Серверов для игры Leanage2

## Frontend

Это клиентская часть проекта, построенная на **React** и предназначенная для простоты, скорости и удобства поддержки.  
Он предоставляет публичные страницы, список серверов, контактную информацию и включает скрытый административный интерфейс для управления контентом.

---

### Маршруты (Routes)

Приложение использует **React Router** для навигации:

| Маршрут | Описание |
|---------|----------|
| `/` | Главная страница (лендинг) |
| `/rental` | Страница с информацией о размещении сервера |
| `/user_agreement` | Пользовательское соглашение |
| `/contacts` | Контакты и информация о поддержке |
| `/x5y6z_admin` | Панель входа администратора |
| `/admin/editor` | Панель редактора (управление контентом и серверами) |
| `*` | Страница 404 (не найдено) |

---

### Используемые технологии

- **React** — фреймворк для UI  
- **React Router** — маршрутизация  
- **TailwindCSS** — стилизация  
- **fetch API** — взаимодействие с бэкендом  
- **Vite** — сборка проекта  

---

### Быстрый старт

```bash
npm install
npm run dev

---

# Backend API

FastAPI бэкенд для управления списками серверов Lineage 2 с функциональностью админ-панели.

## Особенности

- **Управление серверами**: CRUD операции для серверов L2
- **Аутентификация администратора**: Безопасная аутентификация на основе API-ключа
- **Загрузка медиа**: Загрузка баннеров и заголовочных изображений
- **Конфигурация баннеров**: Гибкая настройка рекламных баннеров и их ротации
- **CORS поддержка**: Готова для интеграции с фронтендом
- **Обслуживание статических файлов**: Отдача загруженных изображений

## Структура данных

### Хранение серверов
Сервера хранятся в файле `servers.json` (отказ от SQLite в пользу JSON-хранилища):
```json
[
  {
    "id": 1,
    "name": "Название сервера",
    "url": "Ссылка на сайт сервера",
    "open_date": "Дата открытия сервера",
    "rating": "Рейтинг сервера",
    "status": true,
    "description": {
      "type": "Хроника",
      "vip_status": "top/vip/default",
      "restart": "true/false"
    }
  }
]
```

### Конфигурация баннеров
Файл `banner_config.json` управляет баннерами на сайте:
```json
{
  "banners": [
    {
      "file": "banner.webp",
      "url": "https://ссылка.на.сайт"
    },
    {
      "file": "header_desktop.webp",
      "url": ""
    },
    {
      "file": "header_mobile.webp",
      "url": ""
    }
  ],
  "interval": 7
}
```

**Описание полей:**
- `banners`: Массив объектов с баннерами
  - `file`: Имя файла баннера
  - `url`: Ссылка, на которую ведёт баннер (может быть пустой)
- `interval`: Интервал смены рекламных баннеров в секундах

**Поддерживаемые типы баннеров:**
- `banner` - рекламные баннеры (допускается нумерация: banner.webp, banner2.webp, banner3.webp...)
- `header_desktop` - шапка сайта для десктопной версии
- `header_mobile` - шапка сайта для мобильной версии

---

## Быстрый старт

### 1. Установка зависимостей

```bash
pip install -r requirements.txt
```

### 2. Настройка окружения

Отредактируйте файл `.env`:

```env
ADMIN_KEY=your_super_secret_admin_key_here_change_this
```

**ВАЖНО**: Измените `ADMIN_KEY` на безопасную случайную строку!

### 3. Запуск сервера

```bash
python main.py
```

Или с использованием uvicorn напрямую:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API будет доступен по адресам:
- **API**: http://localhost:8000
- **Документация**: http://localhost:8000/docs
- **Панель администратора**: http://localhost:8000/admin

---

## API Endpoints

### Публичные endpoints
- `GET /` - Информация об API
- `GET /health` - Проверка работоспособности
- `GET /servers/` - Список всех серверов
- `GET /servers/{id}` - Получение конкретного сервера
- `GET /media/list` - Список загруженных медиафайлов
- `GET /media/config` - Получение конфигурации баннеров
- `GET /static/{filename}` - Отдача статических файлов

### Endpoints администратора (требуют Authorization Header)
- `POST /servers/` - Создание сервера
- `PUT /servers/{id}` - Обновление сервера
- `DELETE /servers/{id}` - Удаление сервера
- `POST /media/upload/{filename}` - Загрузка изображений
- `DELETE /media/{filename}` - Удаление медиафайла
- `POST /media/config` - Сохранение конфигурации баннеров

## Аутентификация

Все endpoints администратора требуют заголовок `Authorization`:

```
Authorization: Bearer your_admin_key_here
```

### Пример с curl:

```bash
# Создание сервера
curl -X POST -H "Authorization: Bearer your_admin_key_here" \
     -H "Content-Type: application/json" \
     -d '{
       "name": "Test Server",
       "url": "https://myl2servers.com",
       "open_date": "2024-01-01T00:00:00",
       "rating": "5x",
       "status": true,
       "description": {
         "type": "Interlude",
         "vip_status": "default",
         "restart": "false"
       }
     }' \
     http://localhost:8000/servers/
```

### Пример с JavaScript:

```javascript
const API_BASE = 'http://localhost:8000';
const ADMIN_KEY = 'your_admin_key_here';

// Заголовки для запросов администратора
const adminHeaders = {
  'Authorization': `Bearer ${ADMIN_KEY}`,
  'Content-Type': 'application/json'
};

// Получение всех серверов (публичный)
const servers = await fetch(`${API_BASE}/servers/`).then(r => r.json());

// Создание сервера (администратор)
const newServer = await fetch(`${API_BASE}/servers/`, {
  method: 'POST',
  headers: adminHeaders,
  body: JSON.stringify({
    name: 'Новый сервер',
    url: 'https://newserver.com',
    open_date: '2024-01-01T00:00:00',
    rating: 'x5',
    status: true,
    description: {
      type: 'Interlude',
      vip_status: 'default',
      restart: 'false'
    }
  })
}).then(r => r.json());

// Загрузка изображения (администратор)
const formData = new FormData();
formData.append('file', imageFile);

const uploadResult = await fetch(`${API_BASE}/media/upload/banner.webp`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${ADMIN_KEY}` },
  body: formData
}).then(r => r.json());
```

## Загрузка медиа

### Поддерживаемые имена файлов:
- `banner.webp`, `banner2.webp`, `banner3.webp`... - рекламные баннеры
- `header_desktop.webp` - шапка сайта для десктопной версии
- `header_mobile.webp` - шапка сайта для мобильной версии

### Поддерживаемые форматы:
- `.jpg`, `.jpeg`, `.png`, `.webp` (рекомендуется `.webp` для оптимизации)

### Максимальный размер файла: 5MB

Загруженные файлы доступны по адресу `/static/{filename}`

## Руководство администратора

### Создание сервера
Тело сервера должно соответствовать следующей структуре:
```json
{
  "name": "Название сервера",
  "url": "Ссылка на сайт сервера",
  "open_date": "Дата открытия сервера (формат datetime, пример: 2023-01-01T00:00:00)",
  "rating": "Рейтинг сервера",
  "status": "Статус сервера, при true - сервер отображается, при false - скрыт",
  "description": {
    "type": "Хроника",
    "vip_status": "Статус VIP-сервера: top, vip, default",
    "restart": "При true - отображает сервер с бонусом старта"
  }
}
```

### Загрузка медиафайлов
1. Подготовьте файл с одним из разрешённых имён:
   - Для рекламных баннеров (поддерживается постфиксная нумерация): `banner.webp`, `banner2.webp`, `banner3.webp`...
   - Для шапки сайта: `header_desktop.webp` или `header_mobile.webp`
2. Убедитесь, что формат файла поддерживается (`.jpg`, `.jpeg`, `.png`, `.webp`)
3. Загрузите файл через интерфейс администратора
4. Для рекламных баннеров укажите целевую ссылку в конфигурации

### Настройка баннеров
1. Загрузите необходимые файлы баннеров
2. В панели администратора укажите для каждого баннера целевую ссылку (если требуется)
3. Установите интервал смены рекламных баннеров в секундах
4. Сохраните конфигурацию

## Развёртывание

### Локальная разработка
```bash
python main.py
```

### Продакшен (Linux VPS)
```bash
# Установка зависимостей
pip install -r requirements.txt

# Настройка переменных окружения
nano .env

# Запуск с uvicorn
uvicorn main:app --host 0.0.0.0 --port 8000

# Или с gunicorn для продакшена
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Docker
```bash
docker-compose up -d
```

### Конфигурация Nginx (для api.myl2servers.com)
```nginx
server {
    listen 80;
    server_name api.myl2servers.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Безопасность

- Измените `ADMIN_KEY` в `.env` на уникальную случайную строку
- Используйте HTTPS в продакшене
- Рассмотрите возможность добавления rate limiting для публичных endpoints
- API-ключ передаётся в заголовке Authorization
- CORS настроен для домена вашего фронтенда

## Структура файлов

```
back/
├── main.py              # Точка входа FastAPI приложения
├── models.py            # Pydantic модели
├── schemas.py           # Pydantic схемы
├── database.py          # Настройки базы данных (JSON)
├── dependencies.py      # Логика аутентификации
├── json_loader.py       # Загрузка/сохранение JSON данных
├── routers/
│   ├── __init__.py
│   ├── servers.py       # Endpoints для серверов
│   ├── admin.py         # Endpoints администратора
│   └── media.py         # Endpoints для медиа
├── static/              # Загруженные изображения
├── servers.json         # Хранилище серверов
├── banner_config.json   # Конфигурация баннеров
├── requirements.txt     # Python зависимости
├── .env                 # Переменные окружения
├── Dockerfile          # Конфигурация Docker
└── docker-compose.yml  # Docker Compose конфигурация
```

## Важные заметки

1. Все данные серверов хранятся в `servers.json`
2. Конфигурация баннеров хранится в `banner_config.json`
3. Для оптимальной производительности используйте формат `.webp` для изображений
4. Рекламные баннеры автоматически ротируются с заданным интервалом
5. Файлы `header_desktop.webp` и `header_mobile.webp` используются в качестве фона шапки сайта
6. Административная панель доступна по маршруту `/x5y6z_admin` (фронтенд)