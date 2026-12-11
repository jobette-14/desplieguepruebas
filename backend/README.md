# Backend NestJS — Rosato Repostería

API de productos del proyecto Rosato Repostería. Implementa `GET /products` y `POST /products` con validación estricta del cuerpo, CORS para el cliente React y persistencia en PostgreSQL de Neon mediante TypeORM 1 y migraciones versionadas.

## Requisitos

- Node.js 22.21 o superior (probado con Node 26).
- npm.
- Un proyecto de Neon con PostgreSQL.

## Configuración de Neon

El backend admite las dos cadenas que ofrece Neon o las variables `PG*` que genera su extensión. Puedes usar una sola de las cadenas; si usas las dos, deben pertenecer al mismo proyecto y a la misma base de datos.

| Variable | Uso | Tipo de conexión |
| --- | --- | --- |
| `DATABASE_URL` | Aplicación en ejecución | Pooled (host con `-pooler`) |
| `DATABASE_URL_UNPOOLED` | Migraciones | Directa (host sin `-pooler`) |
| `PGHOST`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` | Alternativa a las dos cadenas | El backend construye la URL; `PGHOST` puede ser pooled |
| `PGPORT`, `PGSSLMODE`, `PGCHANNELBINDING` | Opcionales con las variables `PG*` | Puerto, SSL y channel binding |

1. Copia la plantilla de variables:

   ```powershell
   Copy-Item .env.example .env
   ```

   En macOS o Linux:

   ```bash
   cp .env.example .env
   ```

2. En la consola de Neon, abre **Connect** y copia **Pooled connection** y **Direct connection**.
3. Pega cada cadena completa en `backend/.env`. También puedes usar las variables `PGHOST`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` y `PGSSLMODE` que genera la extensión de Neon; el backend construye la URL y usa `PGHOST` sin `-pooler` para las migraciones. No tienes que editar el `sslmode`: en hosts `*.neon.tech` el backend lo normaliza a `verify-full` para validar el certificado.
4. Comprueba la conexión:

   ```bash
   npm run db:check
   ```

5. No publiques `.env`: está excluido por `.gitignore` y `.env.example` solo contiene marcadores.

`db:check` muestra el host, la base y la versión de PostgreSQL sin imprimir la contraseña. Si la tabla `products` aún no existe, indica cómo crearla.

Neon puede suspender proyectos inactivos y tardar en despertar. El backend espera hasta 30 segundos por conexión y reintenta automáticamente las migraciones y la conexión de NestJS antes de darse por vencido.

Si defines solo `DATABASE_URL`, se usa también para migraciones. Si defines solo `DATABASE_URL_UNPOOLED`, se usa también en la aplicación. Lo recomendable es configurar ambas: la pooled para la API y la directa para las migraciones. Al arrancar, el backend comprueba que las dos cadenas apunten a la misma base y falla con un mensaje claro si no coinciden. Si no defines ninguna de las dos cadenas, usa el grupo `PG*` y construye las URLs automáticamente; para las migraciones elimina `-pooler` del host de Neon.

## Instalación y ejecución

```bash
npm install
Copy-Item .env.example .env
# Edita .env con las cadenas de Neon o completa las variables PG*
npm run db:check
npm run start:dev
```

En macOS o Linux usa `cp .env.example .env`.

`npm run start` y `npm run start:dev` aplican automáticamente las migraciones pendientes antes de iniciar NestJS. La primera vez crean la tabla `products`, su índice y los cuatro productos iniciales. No necesitas ejecutar `npm run migration:run` antes, aunque puedes hacerlo si prefieres preparar la base por separado:

```bash
npm run migration:run
```

En un despliegue con varias instancias, ejecuta las migraciones como paso previo y arranca una sola instancia durante la migración.

La API escucha en `http://localhost:3000` por defecto. Puedes cambiar el puerto con `PORT`.

## Variables de entorno

| Variable | Necesidad | Descripción |
| --- | --- | --- |
| `DATABASE_URL` | Al menos una | Cadena pooled para la aplicación. Si falta, se usa `DATABASE_URL_UNPOOLED`. |
| `DATABASE_URL_UNPOOLED` | Al menos una | Cadena directa para migraciones. Si falta, se usa `DATABASE_URL`. |
| `PGHOST`, `PGDATABASE`, `PGUSER`, `PGPASSWORD` | Alternativa | Permiten construir las URLs si no defines las dos cadenas anteriores. |
| `PGPORT` | No | Puerto de PostgreSQL; `5432` por defecto. |
| `PGSSLMODE` | No | Modo SSL; en Neon se normaliza a `verify-full`. |
| `PGCHANNELBINDING` | No | Se añade como `channel_binding` a la URL construida. |
| `PORT` | No | Puerto HTTP; `3000` por defecto. |
| `CORS_ORIGINS` | No | Orígenes permitidos separados por comas. |

Debes definir al menos una de las dos cadenas de Neon o el grupo completo `PGHOST`, `PGDATABASE`, `PGUSER` y `PGPASSWORD`. Si defines las dos cadenas, el backend verifica que apunten al mismo proyecto y base de datos.

## Endpoints

| Método | Ruta | Código | Descripción |
| --- | --- | --- | --- |
| `GET` | `/products` | `200` | Devuelve el catálogo como JSON. |
| `POST` | `/products` | `201` | Crea un producto en Neon y lo devuelve con su `id` UUID. |
| `POST` | `/products` | `400` | Cuerpo inválido, incompleto o con propiedades desconocidas. |
| `PUT` | `/products/:id` | `200` | Reemplaza todos los campos del producto. |
| `PATCH` | `/products/:id` | `200` | Actualiza solo los campos enviados. |
| `DELETE` | `/products/:id` | `200` | Elimina el producto y devuelve un mensaje de confirmación. |
| `PUT`, `PATCH`, `DELETE` | `/products/:id` | `400` | El `id` no tiene formato UUID o el cuerpo no es válido. |
| `PUT`, `PATCH`, `DELETE` | `/products/:id` | `404` | El producto no existe. |

Cuerpo de ejemplo para `POST /products`:

```json
{
  "category": "Postres",
  "name": "Tarta de frutas",
  "description": "Tarta fresca con frutas de temporada.",
  "customization": "Selección de frutas y tamaño."
}
```

Respuesta de ejemplo:

```json
{
  "id": "9d71939d-38ab-40b6-8c78-4986c71f6e0b",
  "category": "Postres",
  "name": "Tarta de frutas",
  "description": "Tarta fresca con frutas de temporada.",
  "customization": "Selección de frutas y tamaño."
}
```

Los campos se recortan con `trim()` y se validan con `class-validator`. Las propiedades desconocidas se rechazan con `forbidNonWhitelisted: true`. Los productos permanecen en PostgreSQL y siguen disponibles después de reiniciar el servidor.

`PUT /products/:id` exige el mismo cuerpo completo que `POST /products`. `PATCH /products/:id` acepta un objeto parcial, pero debe incluir al menos un campo; un cuerpo vacío responde `400`:

```json
{
  "name": "Tarta de frutas actualizada"
}
```

`DELETE /products/:id` responde `200 OK` con un mensaje como `{ "mensaje": "Producto <id> eliminado" }`. Si el `id` no existe, `PUT`, `PATCH` y `DELETE` responden `404 Not Found` con el mensaje `No existe el producto <id>`.

## Migraciones

Las migraciones viven en `src/database/migrations/` y se registran en `src/database/database.config.ts`. TypeORM guarda el historial en la tabla `migrations` de Neon. La API las aplica al arrancar y `npm run migration:run` permite hacerlo manualmente.

```bash
# Aplicar migraciones pendientes (compila y usa la conexión directa)
npm run migration:run

# Comprobar la conexión y el estado de la tabla
npm run db:check

# Compilar sin ejecutar migraciones
npm run build
```

La migración inicial `CreateProductsTable1796961040651` crea la tabla, su índice por fecha de creación y los cuatro productos iniciales. El índice se usa para ordenar el catálogo de forma estable.

Para añadir una migración nueva, crea el archivo en `src/database/migrations/`, regístralo en el arreglo `MIGRATIONS` de `src/database/database.config.ts` y ejecuta `npm run migration:run`. No actives `synchronize`: el esquema se controla únicamente con migraciones.

### Script SQL completo para una base nueva

`database/rosato.sql` contiene todo lo necesario para preparar una base de Neon sin ejecutar la API: la tabla `products`, su índice, los cuatro productos iniciales y el registro de la migración en la tabla `migrations`. Es idempotente, así que puede ejecutarse más de una vez sin duplicar la semilla ni el historial.

Si el proyecto de Neon todavía no tiene la base, créala primero por separado y selecciónala en el SQL Editor:

```sql
CREATE DATABASE "rosato";
```

Después abre `backend/database/rosato.sql`, pégalo completo en el SQL Editor y ejecútalo. El bloque de limpieza está comentado para no borrar datos por accidente; si quieres recrear la base desde cero, descomenta los dos `DROP TABLE` antes de ejecutar.

## CORS

`src/app.setup.ts` autoriza por defecto:

- `http://localhost:5173`
- `http://127.0.0.1:5173`
- `http://localhost:4173`
- `http://127.0.0.1:4173`

Los métodos permitidos son `GET`, `POST`, `PUT`, `PATCH` y `DELETE`.

Para personalizar la lista, define `CORS_ORIGINS` con valores separados por comas:

```bash
CORS_ORIGINS=http://localhost:5173,https://mi-dominio.com npm run start:dev
```

## Estructura relevante

```text
database/
└─ rosato.sql
src/
├─ database/
│  ├─ migrate.ts
│  ├─ run-migrations.ts
│  ├─ check-connection.ts
│  ├─ database.config.ts
│  ├─ database.config.spec.ts
│  └─ migrations/1796961040651-CreateProductsTable.ts
├─ products/
│  ├─ controller/producto.controller.ts
│  ├─ model/
│  │  ├─ product.entity.ts
│  │  ├─ product.interface.ts
│  │  └─ producto.dto.ts
│  ├─ routes/producto.route.ts
│  ├─ service/
│  │  ├─ producto.service.ts
│  │  └─ producto.service.spec.ts
│  └─ producto.module.ts
├─ app.module.ts
├─ app.setup.ts
└─ main.ts
```

### Capas del módulo de productos

- **`routes/producto.route.ts`**: declara `RUTA_PRODUCTOS`, la ruta base que usa el controlador.
- **`controller/producto.controller.ts`**: define los métodos HTTP `GET`, `POST`, `PUT`, `PATCH` y `DELETE`, valida los campos obligatorios y transforma los resultados nulos del servicio en `404`.
- **`model/producto.dto.ts`**: contiene `CreateProductDto`, `UpdateProductDto` y las reglas compartidas de validación y `trim()`.
- **`model/`**: también contiene `ProductEntity` para TypeORM y `Product` como contrato público sin `createdAt`.
- **`service/producto.service.ts`**: concentra el acceso al repositorio, la generación de UUID y devuelve `null` o `false` cuando el producto no existe.
- **`producto.module.ts`**: conecta el repositorio de TypeORM con el controlador y el servicio.

## Pruebas

```bash
npm run build
npm run lint
npm test
npm run test:e2e
```

Las pruebas unitarias y e2e no necesitan conexión a Neon ni escriben en la base real. Cubren la configuración de las cadenas, el contrato JSON, la generación de UUID, los códigos `200`, `201` y `400`, el recorte de cadenas, el rechazo de propiedades desconocidas y la cabecera CORS.

La conexión real se comprueba con:

```bash
npm run db:check
npm run start:dev
curl -i http://localhost:3000/products
```

## Seguridad

- Las credenciales se leen solo de variables de entorno.
- `.env` está excluido del control de versiones; `.env.example` contiene únicamente marcadores.
- `npm run db:check` muestra el host y la base, nunca la contraseña.
- Las URLs de Neon se normalizan a `sslmode=verify-full` para validar el certificado y el host.
- Las migraciones se ejecutan con la conexión directa; la aplicación usa la pooled.
