<<<<<<< HEAD
# Rosato Repostería — React + TypeScript + NestJS + Neon

Aplicación fullstack de práctica basada en la página de **Rosato Repostería**. El cliente React conserva el diseño, los iconos SVG, las animaciones, la validación tipada y el modal accesible del proyecto original. El catálogo se obtiene desde una API NestJS conectada a PostgreSQL de Neon, incluye búsqueda reactiva y permite registrar productos que se guardan de forma persistente y aparecen de inmediato en pantalla.

## Tecnologías

- Frontend: React 19, TypeScript 6, Vite 8, CSS puro con metodología BEM y ESLint.
- Backend: NestJS 12 con ESM, TypeORM 1, PostgreSQL de Neon, `class-validator`, `class-transformer`, Vitest y Supertest.
- Comunicación: `fetch` con JSON sobre HTTP y CORS restringido a los orígenes del cliente.
- Base de datos: migraciones versionadas, conexión pooled para la aplicación y directa para las migraciones.

## Requisitos

- Node.js 22.21 o superior (probado con Node 26).
- npm.
- Un proyecto de Neon con PostgreSQL.

## Instalación

### Frontend

```bash
npm install
```

### Backend

```bash
cd backend
npm install
Copy-Item .env.example .env
```

En macOS o Linux:

```bash
cp .env.example .env
```

Completa `backend/.env` con las cadenas que ofrece Neon en **Connect**:

- `DATABASE_URL`: conexión pooled, usada por la aplicación.
- `DATABASE_URL_UNPOOLED`: conexión directa, usada por las migraciones.

También puedes usar las variables `PGHOST`, `PGDATABASE`, `PGUSER`, `PGPASSWORD`, `PGSSLMODE` y `PGCHANNELBINDING` que genera la extensión de Neon. El backend construye las URLs a partir de ellas y elimina `-pooler` del host para las migraciones.

Puedes pegar las cadenas tal como las muestra Neon. En hosts `*.neon.tech` el backend normaliza `sslmode` a `verify-full` para validar el certificado. Si defines solo una de las dos variables, se usa también para la otra operación; si defines las dos, deben pertenecer al mismo proyecto y base de datos. El archivo `.env` está excluido de Git.

Comprueba la conexión:

```bash
npm run db:check
```

No hace falta aplicar las migraciones a mano: al arrancar, la API crea la tabla `products`, su índice y los cuatro productos iniciales. También puedes ejecutar `npm run migration:run` si prefieres preparar la base por separado.

## Ejecución

Abre dos terminales desde la carpeta `mi-primera-app`.

**Terminal 1 — API NestJS:**

```bash
cd backend
npm run start:dev
```

La API queda disponible en `http://localhost:3000`. Al arrancar aplica automáticamente las migraciones pendientes mediante la conexión directa, por lo que `npm run migration:run` es opcional en un entorno local de una sola instancia. Si Neon está suspendido, el backend espera hasta 30 segundos y reintenta la conexión antes de fallar.

**Terminal 2 — cliente React:**

```bash
npm run dev -- --port 5173 --strictPort
```

La página se abre en `http://localhost:5173`.

El backend autoriza mediante CORS los orígenes `http://localhost:5173`, `http://127.0.0.1:5173`, `http://localhost:4173` y `http://127.0.0.1:4173`. Para usar otro origen, define `CORS_ORIGINS` con una lista separada por comas al iniciar NestJS. Si el cliente se sirve desde otra URL, define `VITE_API_URL` antes de compilar o iniciar Vite; el valor predeterminado es `http://localhost:3000`.

## API de productos

### `GET /products`

Responde `200 OK` con un arreglo JSON ordenado por fecha de creación:

```json
[
  {
    "id": "9d71939d-38ab-40b6-8c78-4986c71f6e0b",
    "category": "Bizcochos",
    "name": "Bizcocho personalizado",
    "description": "Elaborado para cumpleaños y celebraciones.",
    "customization": "Diseño, tamaño y decoración."
  }
]
```

### `POST /products`

Responde `201 Created` con el producto creado, incluido su `id` UUID. El cuerpo debe enviarse como JSON:

```json
{
  "category": "Postres",
  "name": "Tarta de frutas",
  "description": "Tarta fresca con frutas de temporada.",
  "customization": "Selección de frutas y tamaño."
}
```

Reglas del `CreateProductDto`:

| Campo | Regla |
| --- | --- |
| `category` | Texto obligatorio, entre 3 y 40 caracteres, solo letras y espacios. |
| `name` | Texto obligatorio, entre 3 y 80 caracteres, letras, números y espacios. |
| `description` | Texto obligatorio, entre 5 y 200 caracteres. |
| `customization` | Texto obligatorio, entre 3 y 200 caracteres. |

Los valores se recortan con `trim()` antes de validarse y guardarse. Si falta un campo, está vacío o no cumple una regla, el `ValidationPipe` global responde `400 Bad Request`. Las propiedades desconocidas también producen `400`, porque se usa `forbidNonWhitelisted: true`.

### `PUT /products/:id`

Reemplaza el producto completo y responde `200 OK`. El cuerpo debe incluir los cuatro campos con las mismas reglas del `POST`:

```json
{
  "category": "Postres",
  "name": "Tarta de frutas actualizada",
  "description": "Tarta fresca con frutas de temporada.",
  "customization": "Selección de frutas y tamaño."
}
```

### `PATCH /products/:id`

Actualiza solo los campos enviados y responde `200 OK`. Debe incluir al menos una propiedad válida; un cuerpo vacío responde `400`.

```json
{
  "name": "Tarta de frutas actualizada"
}
```

### `DELETE /products/:id`

Elimina el producto y responde `200 OK` con un mensaje de confirmación, por ejemplo `{ "mensaje": "Producto <id> eliminado" }`. Si el `id` no existe, responde `404`.

Los productos se guardan en PostgreSQL de Neon. A diferencia de una colección en memoria, permanecen disponibles después de reiniciar NestJS. TypeORM guarda el historial de migraciones en la tabla `migrations` y la aplicación nunca usa `synchronize` en producción.

### Solución de problemas de conexión

| Mensaje | Causa y solución |
| --- | --- |
| `todavía contiene los marcadores` | `backend/.env` sigue con `USUARIO`, `CONTRASENA` o el host de ejemplo. Pega las cadenas completas de Neon. |
| `apuntan a bases distintas` | `DATABASE_URL` y `DATABASE_URL_UNPOOLED` son de proyectos diferentes. Usa las dos cadenas del mismo proyecto. |
| `password authentication failed` | Usuario o contraseña incorrectos. Copia de nuevo la cadena; no recortes ni recodifiques la contraseña. |
| `ENOTFOUND` | El host está mal escrito o el proyecto de Neon ya no existe. Vuelve a copiar la cadena en **Connect**. |
| `ECONNREFUSED` o `timeout` | Sin conexión, firewall bloqueando o proyecto de Neon suspendido. Revisa la red y el panel de Neon. |
| `sslmode` o certificado | Deja que el backend normalice la URL; no elimines los parámetros SSL de la cadena. |

Ejemplo con `curl`:

```bash
curl -i -X POST http://localhost:3000/products -H "Content-Type: application/json" -H "Origin: http://localhost:5173" -d "{\"category\":\"Postres\",\"name\":\"Tarta de frutas\",\"description\":\"Tarta fresca con frutas de temporada.\",\"customization\":\"Selección de frutas y tamaño.\"}"
```

## Integración en React

- `src/services/products.ts` centraliza las llamadas `fetchProducts` y `createProduct`, valida el JSON recibido y traduce los errores HTTP a mensajes en español.
- `src/hooks/useProducts.ts` ejecuta `GET /products` dentro de `useEffect`, usa `AbortController` para cancelar la petición al desmontar y expone los estados `products`, `loading` y `error`, además de `reload` y `addProduct`.
- `ProductsSection` muestra un estado de carga, un mensaje de error con botón **Reintentar**, el catálogo agrupado por categoría y el total de productos.
- La búsqueda convierte la consulta con `.trim().toLowerCase()` y aplica `.filter()` sobre categoría, nombre, descripción y personalización. El resumen indica cuántos productos coinciden.
- `ProductForm` valida los cuatro campos con las mismas reglas del DTO. Al enviar, ejecuta `POST /products` dentro de `try...catch`, deshabilita el botón mientras guarda y muestra el error del servidor o de red sin bloquear la interfaz.
- Cuando el `POST` responde `201`, el producto devuelto se agrega al estado y aparece en el catálogo de inmediato. La búsqueda se limpia para que el nuevo producto sea visible.
- `CounterSection` añade un contador de porciones con `useState`. Los botones permiten aumentar, disminuir con mínimo 0 y reiniciar; el valor se anuncia con `aria-live="polite"` y es independiente del formulario de pedido.

## Formulario de solicitud

`OrderForm` conserva la validación tipada con `FormValues`, `FormErrors` y `FormField`, los mensajes por campo, el botón deshabilitado mientras haya errores y el modal nativo `<dialog>`. Este formulario recoge una solicitud de pedido y mantiene su comportamiento local de demostración; el alta que persiste en Neon es el formulario de productos descrito arriba.

### Estado controlado y tipos

`src/types/order.ts` define `FormValues` como una interfaz estricta: todas las claves son obligatorias y de tipo `string`. `FormField` se deriva con `keyof FormValues` y `FormErrors` con `Partial<Record<FormField, string>>`, por lo que no puede declararse un error para un campo inexistente.

Cada input tiene un `name` que coincide con una clave de `FormValues` y se vincula con `value={values.campo}`. Un único `handleChange(event: ChangeEvent<HTMLInputElement>)` lee `event.target.name`, comprueba con un type guard que sea una clave conocida y actualiza el estado con una copia. `ProductForm` aplica el mismo patrón con `ProductFormValues`, `ProductFormField` y `ProductFormErrors`.

## Estructura

```text
mi-primera-app/
├─ backend/
│  ├─ database/rosato.sql
│  ├─ src/
│  │  ├─ database/
│  │  │  ├─ migrate.ts
│  │  │  ├─ run-migrations.ts
│  │  │  ├─ check-connection.ts
│  │  │  ├─ database.config.ts
│  │  │  ├─ database.config.spec.ts
│  │  │  └─ migrations/1796961040651-CreateProductsTable.ts
│  │  ├─ products/
│  │  │  ├─ controller/producto.controller.ts
│  │  │  ├─ model/
│  │  │  │  ├─ product.entity.ts
│  │  │  │  ├─ product.interface.ts
│  │  │  │  └─ producto.dto.ts
│  │  │  ├─ routes/producto.route.ts
│  │  │  ├─ service/
│  │  │  │  ├─ producto.service.ts
│  │  │  │  └─ producto.service.spec.ts
│  │  │  └─ producto.module.ts
│  │  ├─ app.module.ts
│  │  ├─ app.setup.ts
│  │  └─ main.ts
│  ├─ test/
│  │  ├─ app.e2e-spec.ts
│  │  └─ products.e2e-spec.ts
│  ├─ .env.example
│  └─ README.md
├─ public/
├─ src/
│  ├─ assets/
│  ├─ components/
│  │  ├─ layout/
│  │  ├─ sections/
│  │  └─ ui/
│  ├─ hooks/useProducts.ts
│  ├─ services/products.ts
│  ├─ styles/
│  ├─ types/
│  ├─ App.tsx
│  ├─ main.tsx
│  └─ vite-env.d.ts
└─ README.md
```

## Scripts

| Carpeta | Comando | Descripción |
| --- | --- | --- |
| Raíz | `npm run dev` | Servidor de desarrollo con HMR. |
| Raíz | `npm run build` | Comprueba tipos con `tsc -b` y genera `dist/`. |
| Raíz | `npm run preview` | Sirve la compilación de producción. |
| Raíz | `npm run lint` | Ejecuta ESLint. |
| `backend/` | `npm run start:dev` | NestJS en modo observación; aplica migraciones pendientes. |
| `backend/` | `npm run db:check` | Comprueba la conexión de Neon y el estado de la tabla. |
| `backend/` | `npm run migration:run` | Compila y aplica migraciones con la conexión directa. |
| `backend/` | `npm run build` | Compila la API. |
| `backend/` | `npm run lint` | Ejecuta oxlint con tipos. |
| `backend/` | `npm test` | Pruebas unitarias con Vitest. |
| `backend/` | `npm run test:e2e` | Pruebas de integración con Supertest. |

## Pruebas y comprobaciones

```bash
# Frontend
npm run build
npm run lint

# Backend
cd backend
npm run build
npm run lint
npm test
npm run test:e2e
```

Las pruebas unitarias y e2e no necesitan conexión a Neon ni escriben en la base real: usan repositorios en memoria o módulos aislados. Cubren la configuración de las cadenas, el catálogo, la creación de productos con UUID, el recorte de espacios, los códigos `200`, `201` y `400`, el rechazo de propiedades desconocidas y la cabecera CORS para `http://localhost:5173`.

La integración real con Neon se comprueba con `npm run db:check`, arrancando la API y consultando los endpoints. El catálogo inicial contiene cuatro productos y las altas sobreviven al reinicio del servidor.

## Accesibilidad y rendimiento

- La tabla conserva `<caption>`, encabezados con `scope` y agrupación por categoría.
- El buscador tiene etiqueta asociada y un resumen con `role="status"`.
- Los errores de carga usan `role="alert"` y ofrecen una acción de reintento.
- El formulario de productos asocia errores con `aria-invalid` y `aria-describedby`, y comunica el resultado del envío con `role="status"` o `role="alert"`.
- Las animaciones solo usan `transform` y `opacity`, y se desactivan con `prefers-reduced-motion`.

## Comandos ejecutados

```bash
# Frontend
npm install
npm run build
npm run lint
npm run dev -- --port 5173 --strictPort

# Backend
npm install
npm run build
npm run lint
npm test
npm run test:e2e
npm run db:check
npm run migration:run
npm run start:dev
```
=======
# desplieguepruebas
>>>>>>> origin/main
