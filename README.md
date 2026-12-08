# App Pedidos

Repositorio del backend Node/Express y la aplicación Ionic/Capacitor.

## Despliegue

- La API existente se ejecuta desde la raíz y expone `/api/health`.
- El frontend está en `appPedidos/`; `render.yaml` lo configura como un sitio estático Render. Publica el contenido generado en `appPedidos/www` y reescribe las rutas de Angular a `index.html`.
- La app de producción consume la API `https://api-pedidos-bwd8.onrender.com/api`.
- Configura `BD_HOST`, `BD_DATABASE`, `BD_USER`, `BD_PASSWORD`, `BD_PORT`, `BD_SSL` y `JWT_SECRET` como variables privadas en Render. No guardes los valores reales en GitHub.
- Al conectar/sincronizar el Blueprint de Render con la rama `render-ready`, se crea el sitio estático del frontend. La API sigue usando su servicio actual.

## Android

La APK de instalación generada para la versión 1.1 está en `downloads/appPedidos-1.1.apk`. La app conserva el mismo identificador Android que la versión anterior.

Para actualizar el APK después de modificar el frontend:

1. Ejecuta `npm ci` y `npm run build` dentro de `appPedidos/`.
2. Ejecuta `npx cap sync android` desde `appPedidos/`.
3. Ejecuta `android/gradlew.bat assembleDebug` dentro de `appPedidos/`.
4. Copia `appPedidos/android/app/build/outputs/apk/debug/app-debug.apk` a `downloads/` con un nombre de versión nuevo.
