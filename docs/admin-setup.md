# Configuración Admin ATV Tenis (cPanel + MySQL)

## 1) Crear base de datos en cPanel
- Crea la base de datos (ej: `atv_tenis`).
- Crea un usuario y asígnalo con **ALL PRIVILEGES**.

## 2) Configurar credenciales en `api/config.php`
Puedes usar variables de entorno o editar directamente.

- `ATV_DB_HOST`
- `ATV_DB_NAME`
- `ATV_DB_USER`
- `ATV_DB_PASS`

Ruta: [`api/config.php`](../api/config.php:1)

## 3) Importar esquema
Sube el archivo SQL y ejecútalo en phpMyAdmin:

Ruta: [`api/schema.sql`](../api/schema.sql:1)

## 4) Crear/forzar usuario admin
Si el insert del SQL no aplica (por ejemplo, ya existe o cambiaste la clave), ejecuta esta URL:

```
/api/admin_bootstrap.php?email=contacto@atvtenis.cl&password=Admin2026!
```

Ruta: [`api/admin_bootstrap.php`](../api/admin_bootstrap.php:1)

## 5) Sembrar datos iniciales (opcional)
### Ranking
- Sube el JSON actual en [`data/rankings.json`](../data/rankings.json:1)
- Ejecuta:

```
/api/seed_rankings.php
```

### Torneos
- Sube el JSON en [`data/tournaments.json`](../data/tournaments.json:1)
- Ejecuta:

```
/api/seed_tournaments.php
```

## 6) Acceso al panel administrador
URL:

```
/pages/admin.html
```

Credenciales:
- Email: contacto@atvtenis.cl
- Contraseña: Admin2026!

## 8) Prueba local (opción más simple)
La forma más simple en Windows es usar **XAMPP** (incluye Apache + MySQL + PHP).

> Importante: si usas Live Server (puerto 5500), **no ejecuta PHP** y la API responderá 405/404. Debes usar Apache de XAMPP o `php -S`.

1) Instala XAMPP y abre el panel.
2) Inicia **Apache** y **MySQL**.
3) Copia el proyecto completo en:

```
C:\xampp\htdocs\ATV Tenis
```

4) En phpMyAdmin, crea la base de datos e importa el esquema:
   - [`api/schema.sql`](../api/schema.sql:1)
5) Edita las credenciales de BD en:
   - [`api/config.php`](../api/config.php:1)
6) En tu navegador, abre:

```
http://localhost/ATV%20Tenis/pages/admin.html
```

7) Si necesitas forzar el admin:

```
http://localhost/ATV%20Tenis/api/admin_bootstrap.php?email=contacto@atvtenis.cl&password=Admin2026!
```

## 9) Si aparece 403 Forbidden en localhost
Esto suele ocurrir cuando Apache bloquea carpetas con espacios o permisos:

1) Renombra la carpeta a algo sin espacios, por ejemplo:

```
C:\xampp\htdocs\atv_tenis
```

2) Abre la URL con el nuevo nombre:

```
http://localhost/atv_tenis/pages/admin.html
```

3) Si persiste, revisa en `C:\xampp\apache\conf\httpd.conf` que el bloque de `DocumentRoot` tenga:

```
<Directory "C:/xampp/htdocs">
    AllowOverride All
    Require all granted
</Directory>
```

Luego reinicia Apache.


## 7) Endpoints disponibles
- POST/DELETE: [`api/auth.php`](../api/auth.php:1)
- CRUD Noticias: [`api/news.php`](../api/news.php:1)
- CRUD Torneos: [`api/tournaments.php`](../api/tournaments.php:1)
- Ranking: [`api/rankings.php`](../api/rankings.php:1)
