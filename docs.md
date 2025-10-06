# Admin Panel – Documentación

Este directorio (`adminpanel/`) contiene la aplicación web administrativa de **Paola Informa**, construida con React + Vite y conectada al mismo backend Firebase que la app móvil.

## 1. Arquitectura general

- **Framework**: React 19 con Vite.
- **Routing**: React Router (SPA con rutas protegidas).
- **Estado global de autenticación**: `src/context/AuthContext.jsx` usa Firebase Auth.
- **Datos**: Firestore (`news`, `notifications`, `events`, `users`, documento `settings/general`).
- **Estilos**: CSS modular básico (`src/App.css` y `src/index.css`).

### 1.1 Estructura relevante

```
adminpanel/
├── src/
│   ├── App.jsx                # Rutas, AuthProvider, layout protegido
│   ├── App.css / index.css    # Estilos base
│   ├── firebase.js            # Inicialización Firebase (Auth + Firestore)
│   ├── context/
│   │   └── AuthContext.jsx    # onAuthStateChanged, signOut
│   ├── layouts/
│   │   └── DashboardLayout.jsx
│   ├── components/
│   │   └── Sidebar.jsx
│   └── pages/
│       ├── LoginPage.jsx      # Login + recuperación de contraseña
│       ├── DashboardPage.jsx  # Accesos rápidos
│       ├── NewsPage.jsx       # CRUD básico noticias
│       ├── NotificationsPage.jsx
│       ├── EventsPage.jsx
│       ├── UsersPage.jsx
│       └── SettingsPage.jsx   # Edita settings/general
├── package.json               # Scripts y dependencias
├── README.md                  # Uso básico
└── docs.md                    # << este archivo
```

## 2. Configuración previa

1. **Variables de entorno**: crea `.env` o `.env.local` en `adminpanel/` con las mismas credenciales del proyecto Firebase (prefijo `VITE_`):
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
2. **Instalar dependencias**: desde `adminpanel/` ejecutar `npm install`.
3. **Reglas de seguridad** (recomendado): protege Firestore para permitir lecturas/escrituras sólo a administradores autenticados. Considera claims personalizados (`isEditor` / `isAdmin`).

## 3. Scripts útiles (package.json)

- `npm run dev`: levanta Vite en modo desarrollo (`http://localhost:5173`).
- `npm run build`: compila la app (salida en `dist/`).
- `npm run preview`: sirve el build generado.
- `npm run lint`: ejecuta ESLint con la configuración base.

> No existe `npm run start`, usa `npm run dev` para desarrollo.

## 4. Flujo de autenticación

- `AuthProvider` escucha `onAuthStateChanged` y expone `{ user, loading, signOut }`.
- `ProtectedRoute` (en `App.jsx`) muestra un splash mientras `loading`; si no hay usuario, redirige a `/login`.
- `LoginPage` usa `signInWithEmailAndPassword` y botón de recuperación (`sendPasswordResetEmail`).
- Cierre de sesión desde el topbar (`DashboardLayout`).

### Mejores prácticas

- Define roles/grupos en Firestore o usa custom claims para segmentar permisos.
- Habilita MFA para cuentas de administrador.
- No expongas credenciales en el frontend; usa reglas de seguridad estrictas.

## 5. Módulos y páginas clave

### 5.1 `firebase.js`
- Inicializa Firebase sólo una vez (`getApps()/getApp()`).
- Exporta `auth` y `db` (Firestore). Asegúrate de tener habilitados Auth/Firestore en el proyecto.

### 5.2 `NewsPage` / `NotificationsPage` / `EventsPage`
- `useMemo` + `query()` para reutilizar consultas ordenadas.
- Formularios controlados con `useState` y envío a `addDoc`.
- Se usan `Timestamp.fromDate(new Date(...))` para guardar tiempos.
- Tras crear, recargan la colección (`loadNews()`, etc.) con `getDocs`.
- Botón Eliminar (solo en noticias) ejemplo de `deleteDoc`.

### 5.3 `UsersPage`
- Lista documentos `users` (no crea usuarios en Auth, sólo en Firestore). Si necesitas sincronizar, usa Cloud Functions.

### 5.4 `SettingsPage`
- Lee/escribe documento `settings/general` (`setDoc` con `merge`). Ideal para banderas globales.

### 5.5 `DashboardPage`
- Tarjetas enlazadas a `/news`, `/notifications`, `/settings`. Estilo en `App.css` (`.card`, `.card--link`).

## 6. Buenas prácticas de desarrollo

- **Sin BOM**: mantén archivos en UTF-8 sin BOM para evitar errores de compilación (Vite/oxc puede fallar). Puedes reescribir con `Set-Content` o editores que aseguren UTF-8.
- **Prefijos Vite**: recuerda que sólo se exponen al cliente variables que comienzan con `VITE_`.
- **Logs y errores**: `setError(err.message)` expone mensajes genéricos. Para producción considera mapear códigos a mensajes más amigables.
- **Optimización**: cuando haya listas grandes, usa `limit()` o paginación. Añade `loading`/`saving` states como ya se hace para evitar dobles envíos.
- **Validación**: ampliar formularios con validaciones (longitud, HTML sanitizado). Puedes integrar librerías como React Hook Form en el futuro.
- **Testing**: se recomienda agregar pruebas unitarias (React Testing Library) cuando la funcionalidad crezca.

## 7. Comandos frecuentes

Trabajo diario:
```bash
cd adminpanel
npm run dev           # Desarrollo
npm run build         # Build producción
npm run preview       # Verificar build localmente
npm run lint          # Revisar estilo (JS/React)
```

Mantenimiento:
- `npm audit fix` o `npm update` según sea necesario.
- Revisa actualizaciones de Firebase y React Router periódicamente.

## 8. Despliegue sugerido

1. Ejecuta `npm run build` → genera `dist/`.
2. Sube a un hosting estático compatible (Firebase Hosting, Vercel, Netlify, Cloudflare Pages, etc.).
3. Configura redirección SPA (todas las rutas hacia `index.html`).
4. Asegura variables de entorno (`VITE_*`) en el hosting.

## 9. Checklist de seguridad

- Reglas de Firestore limitadas por rol.
- HTTPS en hosting final.
- Revisar logs de acceso (Cloudflare Worker / Firebase) para detectar actividad sospechosa.
- Cambiar periódicamente `WEBHOOK_SECRET` y tokens (`EXPO_ACCESS_TOKEN`).

## 10. Roadmap (ideas futuras)

- Sincronizar creación de usuarios con Firebase Auth.
- Editor WYSIWYG para noticias.
- Subida de imágenes a Storage con previsualización.
- Filtros y búsqueda (usa `where`, índices).
- Auditoría de acciones (colección `adminLogs`).
- Integrar notificaciones push automáticas vía Worker ya configurado.

---
Mantén este documento actualizado conforme agregues nuevas secciones o scripts. Es útil como punto de entrada para nuevos colaboradores o para recordar configuraciones clave.
