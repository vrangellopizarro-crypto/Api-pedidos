# App Pedidos

Repositorio del backend Node/Express y la aplicación Ionic/Capacitor.

## Despliegue

- La API existente se ejecuta desde la raíz y expone `/api/health`.
- El frontend está en `appPedidos/`; `render.yaml` lo configura como un sitio estático Render. Publica el contenido generado en `appPedidos/www` y reescribe las rutas de Angular a `index.html`.
- La app de producción consume la API `https://api-pedidos-bwd8.onrender.com/api`.
- Configura `BD_HOST`, `BD_DATABASE`, `BD_USER`, `BD_PASSWORD`, `BD_PORT`, `BD_SSL` y `JWT_SECRET` como variables privadas en Render. No guardes los valores reales en GitHub.
- Al conectar/sincronizar el Blueprint de Render con la rama `render-ready`, se crea el sitio estático del frontend. La API sigue usando su servicio actual.

### Imágenes en Render

Las imágenes de `src/uploads/` se sirven como `/uploads/<archivo>` y la API guarda esa ruta en `productos.prod_imagen` al crear o actualizar un producto con una imagen. `appPedidos` construye la URL pública usando el dominio de la API.

El disco del servicio API de Render es efímero por defecto. En el servicio existente `srv-dc7ja0ivcj2c73ams3gg`, agrega un Persistent Disk con punto de montaje `/var/data` y configura `UPLOADS_DIR=/var/data/uploads`. El middleware copia al disco las imágenes incluidas en `src/uploads/` si todavía no existen y deja ahí las nuevas cargas para que sobrevivan a reinicios y despliegues. Este cambio no crea otro servicio.

Después de desplegar el API con los archivos de `src/uploads/`, ejecuta una vez el SQL de `sql/vincular-imagenes-productos.sql` en la base `base20262` de TiDB para asociar las diez imágenes de catálogo existentes con sus productos. El esquema ya incluye `prod_imagen`; no requiere ALTER TABLE. Las imágenes nuevas se asocian automáticamente cuando se envían en la carga del producto por la API.

## Android

La APK de instalación generada para la versión 1.1 está en `downloads/appPedidos-1.1.apk`. La app conserva el mismo identificador Android que la versión anterior. La siguiente versión debe incrementar `versionCode` y `versionName` en `appPedidos/android/app/build.gradle`.

Para actualizar el APK después de modificar el frontend:

1. Ejecuta `npm ci` y `npm run build` dentro de `appPedidos/`.
2. Ejecuta `npx cap sync android` desde `appPedidos/`.
3. Ejecuta `android/gradlew.bat assembleDebug` dentro de `appPedidos/`.
4. Copia `appPedidos/android/app/build/outputs/apk/debug/app-debug.apk` a `downloads/` con un nombre de versión nuevo.
