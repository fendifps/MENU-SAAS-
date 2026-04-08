# 🍽️ Albert Mofongo — Restaurant SaaS

Sistema completo de gestión de restaurante con menú digital para tablets, sistema de órdenes en tiempo real y panel de administración.

---

## 🚀 Tecnologías

| Capa | Stack |
|---|---|
| Frontend | React 18 + Vite + TailwindCSS |
| Backend | Node.js + Express + Socket.io |
| Base de datos | PostgreSQL |
| Auth | JWT |
| Real-time | Socket.io (WebSockets) |

---

## 📂 Estructura del Proyecto

```
/albert-mofongo
  /frontend          → React app (menú, cocina, admin)
  /backend           → API REST + WebSockets
  /database          → Schema SQL + seeds
```

---

## ⚙️ Instalación y Configuración

### 1. Requisitos previos
- Node.js 18+
- PostgreSQL 14+
- npm o yarn

### 2. Base de datos

```bash
# Crear la base de datos
createdb albert_mofongo

# Ejecutar schema y seeds
psql -d albert_mofongo -f database/schema.sql
psql -d albert_mofongo -f database/seed.sql
```

### 3. Backend

```bash
cd backend
cp .env.example .env
# Edita .env con tus credenciales de PostgreSQL y JWT_SECRET
npm install
npm run dev
```

El backend corre en: `http://localhost:4000`

### 4. Frontend

```bash
cd frontend
cp .env.example .env
# Edita VITE_API_URL si el backend corre en otro puerto
npm install
npm run dev
```

El frontend corre en: `http://localhost:5173`

---

## 🔑 Credenciales por defecto (seed)

| Rol | Email | Password |
|---|---|---|
| Admin | admin@albertmofongo.com | Admin123! |

---

## 📱 Vistas

| Ruta | Descripción |
|---|---|
| `/` | Menú digital para tablets |
| `/kitchen` | Vista de cocina (tiempo real) |
| `/admin` | Panel administrativo |
| `/admin/login` | Login de admin |

---

## 🔄 Tiempo real

Se usa **Socket.io**. Cuando un cliente envía una orden:
1. La orden se guarda en PostgreSQL
2. Se emite evento `new_order` a todos los clientes de cocina
3. Cocina actualiza el estado → se emite `order_updated` al menú

---

## 🏗️ Decisiones de Arquitectura

- **Multi-tenant ready**: Todos los modelos tienen `restaurant_id` para futuro SaaS
- **JWT stateless**: Tokens con expiración de 8h para admins
- **Polling de respaldo**: Si WebSockets falla, el cliente hace polling cada 10s
- **Upload de imágenes**: Multer guarda en `/backend/uploads/` (en producción usar S3)
- **Categorías ordenables**: Campo `sort_order` para controlar el orden en el menú
