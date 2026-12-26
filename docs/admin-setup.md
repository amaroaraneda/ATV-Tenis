# Administración de ATV Tenis

1. Crea una base MySQL e importa [el esquema](../api/schema.sql) en una instalación nueva.
2. Configura ATV_DB_HOST, ATV_DB_NAME, ATV_DB_USER y ATV_DB_PASS en el servidor y en la terminal. Usa un usuario dedicado con permisos de lectura y escritura sobre esa base.
3. Desde la raíz, ejecuta en una terminal privada con PHP 8 y PDO MySQL:

   ```sh
   php api/admin_bootstrap.php admin@example.org
   ```

   Sustituye el correo por el tuyo. Guarda la contraseña aleatoria que se muestra una vez. Una dirección existente hace fallar la inserción y conserva su rol y contraseña.
4. Para una base vacía puedes cargar datos iniciales con `php api/seed_rankings.php` y `php api/seed_tournaments.php`. Revisa los datos y respalda la base antes de ejecutar estas operaciones.
5. Abre `pages/admin.html` mediante HTTPS.

## Instalaciones anteriores

Bloquea los tres scripts en el servidor antes de actualizar. Revisa los accesos y las cuentas con privilegios, cambia las claves anteriores e invalida las sesiones antiguas. El historial contiene una contraseña de ejemplo que debe considerarse pública.
