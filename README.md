# Admin Panel (React + Firebase)

Aplicación de escritorio/web para administrar los datos de “Paola Informa”. Está construida con React (Vite) y se conecta al mismo proyecto de Firebase usado por la app móvil.

## Características

- Inicio de sesión con correo y contraseña usando Firebase Auth.
- Recuperación de contraseña por correo electrónico.
- Layout tipo portal administrativo con navegación lateral.
- Vistas iniciales para Dashboard, Noticias, Notificaciones, Eventos, Usuarios y Configuración.
- Formularios básicos para crear registros en Firestore (`news`, `notifications`, `events`, `users`) y edición de `settings/general`.
- Cierre de sesión y protección de rutas para usuarios autenticados.

## Requisitos previos

1. Node.js 18+
2. Proyecto Firebase con Authentication y Firestore habilitados.
3. Valores de configuración web de Firebase.

## Variables de entorno

Crea un archivo `.env` (o `.env.local`) en `adminpanel/` con las mismas credenciales del proyecto que usa la app móvil:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Los valores deben coincidir con los `EXPO_PUBLIC_FIREBASE_*` definidos en `v1/.env`.

## Scripts

```bash
npm install        # instalar dependencias
npm run dev        # entorno de desarrollo (http://localhost:5173)
npm run build      # generar versión de producción
npm run preview    # servir build localmente
```

## Estructura principal

```
src/
├── firebase.js              # inicialización de Firebase (Auth + Firestore)
├── context/AuthContext.jsx  # estado de autenticación global
├── layouts/DashboardLayout.jsx
├── components/Sidebar.jsx
├── pages/
│   ├── LoginPage.jsx
│   ├── DashboardPage.jsx
│   ├── NewsPage.jsx
│   ├── NotificationsPage.jsx
│   ├── EventsPage.jsx
│   ├── UsersPage.jsx
│   └── SettingsPage.jsx
└── App.jsx                   # rutas y protección de sesión
```

## Seguridad y siguientes pasos

- Define reglas de Firestore que limiten el acceso sólo a usuarios administradores.
- Personaliza estilos y componentes según el diseño deseado.
- Integra validaciones adicionales (por ejemplo, subida de imágenes, edición/eliminación avanzada, notificaciones push vía webhook, etc.).
- Considera mover la lógica de creación de usuarios a Cloud Functions si necesitas sincronizar con Firebase Auth.
