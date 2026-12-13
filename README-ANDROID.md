# LABORA — prototipo móvil

Primera versión de demostración de LABORA construida con Expo / React Native.

## Qué incluye esta versión

- Inicio con selector Cliente / Trabajador.
- Lista de trabajos de muestra en República Dominicana.
- Búsqueda y filtros por categoría.
- Formulario para publicar trabajos con precio en RD$.
- Perfil de demostración.
- Navegación entre pantallas.

**Importante:** todavía no hay inicio de sesión real, base de datos en la nube, notificaciones, pagos ni ubicación GPS real. Los trabajos se guardan temporalmente en la memoria de la app.

## Cómo verla en un teléfono Android usando tu PC

1. Instala Node.js LTS desde https://nodejs.org/.
2. Instala la app **Expo Go** en tu Android desde Google Play.
3. Descarga/clona este repositorio en tu PC y abre la carpeta en VS Code.
4. En la terminal de VS Code ejecuta:

   ```powershell
   npm install
   npx expo start
   ```

5. Conecta el móvil y la PC a la misma red Wi-Fi.
6. Escanea con Expo Go el código QR que aparece en la terminal/navegador. Si la red lo impide, prueba `npx expo start --tunnel`.

GitHub guarda el código, pero no ejecuta por sí solo una app móvil. Durante esta prueba, la PC ejecuta el servidor de desarrollo y el móvil muestra la app mediante Expo Go.

## Más adelante

Para que varios teléfonos compartan trabajos y perfiles, habrá que conectar una base de datos y autenticación en la nube. Para instalar la app sin Expo Go, se deberá generar un APK de Android.
