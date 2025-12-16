### Lineage 2 Server Announcement Website

## Frontend

This is the client-side part of the project, built with **React** and designed for simplicity, speed, and ease of maintenance.  
It provides public pages, server listings, contact information, and includes a hidden admin interface for content management.

---

### Routes

The application uses **React Router** for navigation:

| Route | Description |
|-------|-------------|
| `/` | Home page (landing) |
| `/rental` | Server hosting information page |
| `/user_agreement` | User agreement |
| `/contacts` | Contacts and support information |
| `/x5y6z_admin` | Admin login panel |
| `/admin/editor` | Admin editor panel (content & server management) |
| `*` | 404 page (not found) |

---

### Technologies Used

- **React** — UI framework  
- **React Router** — routing  
- **TailwindCSS** — styling  
- **fetch API** — backend communication  
- **Vite** — project build tool  

---

### Quick Start

```bash
npm install
npm run dev
```

---

# Backend API

FastAPI backend for managing Lineage 2 server listings with admin panel functionality.

## Features

- **Server Management**: CRUD operations for L2 servers
- **Admin Authentication**: Secure API key-based authentication
- **Media Upload**: Upload banner and header images
- **Banner Configuration**: Flexible setup for advertising banners and rotation
- **CORS Support**: Ready for frontend integration
- **Static File Serving**: Serve uploaded images

## Data Structure

### Server Storage
Servers are stored in `servers.json` file (moved from SQLite to JSON storage):
```json
[
  {
    "id": 1,
    "name": "Server Name",
    "url": "Server website link",
    "open_date": "Server opening date",
    "rating": "Server rating",
    "status": true,
    "description": {
      "type": "Chronicle",
      "vip_status": "top/vip/default",
      "restart": "true/false"
    }
  }
]
```

### Banner Configuration
The `banner_config.json` file manages website banners:
```json
{
  "banners": [
    {
      "file": "banner.webp",
      "url": "https://link.to/advertisement"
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

**Field descriptions:**
- `banners`: Array of banner objects
  - `file`: Banner filename
  - `url`: Link that the banner leads to (can be empty)
- `interval`: Advertising banner rotation interval in seconds

**Supported banner types:**
- `banner` - advertising banners (supports numbering: banner.webp, banner2.webp, banner3.webp...)
- `header_desktop` - website header for desktop version
- `header_mobile` - website header for mobile version

---

## Quick Start

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Configure Environment

Edit the `.env` file:

```env
ADMIN_KEY=your_super_secret_admin_key_here_change_this
```

**IMPORTANT**: Change `ADMIN_KEY` to a secure random string!

### 3. Start the Server

```bash
python main.py
```

Or using uvicorn directly:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at:
- **API**: http://localhost:8000
- **Documentation**: http://localhost:8000/docs
- **Admin Panel**: http://localhost:8000/admin

---

## API Endpoints

### Public Endpoints
- `GET /` - API information
- `GET /health` - Health check
- `GET /servers/` - List all servers
- `GET /servers/{id}` - Get specific server
- `GET /media/list` - List uploaded media files
- `GET /media/config` - Get banner configuration
- `GET /static/{filename}` - Serve static files

### Admin Endpoints (Require Authorization Header)
- `POST /servers/` - Create server
- `PUT /servers/{id}` - Update server
- `DELETE /servers/{id}` - Delete server
- `POST /media/upload/{filename}` - Upload images
- `DELETE /media/{filename}` - Delete media file
- `POST /media/config` - Save banner configuration

## Authentication

All admin endpoints require `Authorization` header:

```
Authorization: Bearer your_admin_key_here
```

### Example with curl:

```bash
# Create server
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

### Example with JavaScript:

```javascript
const API_BASE = 'http://localhost:8000';
const ADMIN_KEY = 'your_admin_key_here';

// Headers for admin requests
const adminHeaders = {
  'Authorization': `Bearer ${ADMIN_KEY}`,
  'Content-Type': 'application/json'
};

// Get all servers (public)
const servers = await fetch(`${API_BASE}/servers/`).then(r => r.json());

// Create server (admin)
const newServer = await fetch(`${API_BASE}/servers/`, {
  method: 'POST',
  headers: adminHeaders,
  body: JSON.stringify({
    name: 'New Server',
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

// Upload image (admin)
const formData = new FormData();
formData.append('file', imageFile);

const uploadResult = await fetch(`${API_BASE}/media/upload/banner.webp`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${ADMIN_KEY}` },
  body: formData
}).then(r => r.json());
```

## Media Upload

### Supported filenames:
- `banner.webp`, `banner2.webp`, `banner3.webp`... - advertising banners
- `header_desktop.webp` - website header for desktop version
- `header_mobile.webp` - website header for mobile version

### Supported formats:
- `.jpg`, `.jpeg`, `.png`, `.webp` (`.webp` recommended for optimization)

### Maximum file size: 5MB

Uploaded files are accessible at `/static/{filename}`

## Admin Guide

### Creating a Server
Server body should follow this structure:
```json
{
  "name": "Server Name",
  "url": "Server website link",
  "open_date": "Server opening date (datetime format, example: 2023-01-01T00:00:00)",
  "rating": "Server rating",
  "status": "Server status, true - server is displayed, false - hidden",
  "description": {
    "type": "Chronicle",
    "vip_status": "VIP server status: top, vip, default",
    "restart": "When true - displays server with start bonus"
  }
}
```

### Uploading Media Files
1. Prepare a file with one of the allowed names:
   - For advertising banners (supports suffix numbering): `banner.webp`, `banner2.webp`, `banner3.webp`...
   - For website header: `header_desktop.webp` or `header_mobile.webp`
2. Ensure the file format is supported (`.jpg`, `.jpeg`, `.png`, `.webp`)
3. Upload the file through the admin interface
4. For advertising banners, specify the target link in the configuration

### Banner Configuration
1. Upload necessary banner files
2. In the admin panel, specify the target link for each banner (if required)
3. Set the advertising banner rotation interval in seconds
4. Save the configuration

## Deployment

### Local Development
```bash
python main.py
```

### Production (Linux VPS)
```bash
# Install dependencies
pip install -r requirements.txt

# Configure environment variables
nano .env

# Run with uvicorn
uvicorn main:app --host 0.0.0.0 --port 8000

# Or with gunicorn for production
pip install gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Docker
```bash
docker-compose up -d
```

### Nginx Configuration (for api.myl2servers.com)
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

## Security

- Change `ADMIN_KEY` in `.env` to a unique random string
- Use HTTPS in production
- Consider adding rate limiting for public endpoints
- API key is transmitted in the Authorization header
- CORS is configured for your frontend domain

## File Structure

```
back/
├── main.py              # FastAPI application entry point
├── models.py            # Pydantic models
├── schemas.py           # Pydantic schemas
├── database.py          # Database setup (JSON)
├── dependencies.py      # Authentication logic
├── json_loader.py       # JSON data loading/saving
├── routers/
│   ├── __init__.py
│   ├── servers.py       # Server endpoints
│   ├── admin.py         # Admin endpoints
│   └── media.py         # Media endpoints
├── static/              # Uploaded images
├── servers.json         # Server storage
├── banner_config.json   # Banner configuration
├── requirements.txt     # Python dependencies
├── .env                 # Environment variables
├── Dockerfile          # Docker configuration
└── docker-compose.yml  # Docker Compose configuration
```

## Important Notes

1. All server data is stored in `servers.json`
2. Banner configuration is stored in `banner_config.json`
3. Use `.webp` format for images for optimal performance
4. Advertising banners automatically rotate at the specified interval
5. `header_desktop.webp` and `header_mobile.webp` files are used as website header backgrounds
6. Admin panel is accessible via `/x5y6z_admin` route (frontend)