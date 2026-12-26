# ATV Tenis · Plataforma web y panel administrativo

Sitio web y panel de administración desarrollado de forma integral para el circuito regional **ATV Tenis** en Chile. Permite a jugadores y apoderados consultar el calendario de torneos, cuadros de competencia, rankings por categoría y noticias, mientras los administradores gestionan la información del circuito.

[Sitio publicado (atvtenis.cl)](https://www.atvtenis.cl) · [Ver capturas en el portafolio](https://kode-khaki.vercel.app/#atv)

## Funcionalidades principales

- **Calendario y detalle de torneos:** listado de torneos con fechas, sedes, categorías y visualización de cuadros de competencia.
- **Rankings por categoría:** consulta de rankings masculinos y femeninos con respaldo en JSON para mantener disponibilidad en lectura.
- **Noticias y avisos:** publicación y gestión de novedades del circuito desde el panel interno.
- **Panel administrativo:** operaciones CRUD protegidas con sesiones de administrador sobre API PHP y base de datos MySQL.

## Stack y arquitectura

| Capa | Tecnologías |
| :--- | :--- |
| Frontend | HTML5, CSS3, JavaScript (ES6+) |
| Backend | PHP 8 (API REST con PDO) |
| Base de datos | MySQL |
| Despliegue | Hosting Apache / cPanel |

### Módulos principales

- [API de torneos](api/tournaments.php)
- [API de rankings](api/rankings.php)
- [API de noticias](api/news.php)
- [Esquema de base de datos](api/schema.sql)
- [Guía de configuración administrativa](docs/admin-setup.md)

## Seguridad

- Consultas parametrizadas mediante PDO.
- Validación de sesión administrativa para operaciones de escritura.
- Scripts de inicialización (`admin_bootstrap.php`, `seed_rankings.php`, `seed_tournaments.php`) restringidos exclusivamente a ejecución por línea de comandos (CLI), bloqueados vía HTTP.

## Ejecución local

Requisitos: PHP 8 con extensión `pdo_mysql` y MySQL.

1. Configura la base de datos y credenciales siguiendo la [guía de configuración](docs/admin-setup.md).
2. Levanta un servidor local desde la raíz del proyecto:

```bash
php -S 127.0.0.1:8080
```

3. Abre [http://127.0.0.1:8080/](http://127.0.0.1:8080/) en tu navegador.
