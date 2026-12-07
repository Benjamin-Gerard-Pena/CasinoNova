# CasinoNova

Casino web con saldo ficticio en CLP. Flujo principal: crear cuenta, iniciar sesión, elegir un juego, apostar, ver el historial (editar comentario o eliminar partidas) y cerrar sesión. También se puede depositar saldo en la billetera.

## Integrantes

- Benjamín Peña: backend (Express, MongoDB, rutas de la API)
- Diego Sánchez: vistas React y registro de pruebas
- Nicolás Quezada: integración React ↔ API

## Requisitos

- Node 20 o superior
- Cuenta de MongoDB Atlas

## Instalación

```bash
cd servidor
npm install
cp .env.example .env   # llenar los valores
npm run dev
```

En otra terminal:

```bash
cd cliente
npm install
cp .env.example .env
npm run dev
```

## Variables de entorno

`servidor/.env` (copiar desde `servidor/.env.example`):

| Variable | Qué es |
| --- | --- |
| `MONGO_URI` | URI de conexión a MongoDB Atlas (pedirla al equipo; nunca se sube al repo) |
| `PORT` | Puerto de Express (por defecto 3000) |
| `SESSION_SECRET` | Texto largo y aleatorio para firmar la cookie de sesión |
| `FRONTEND_URL` | URL del cliente (en local `http://localhost:5173`) |
| `DNS_SERVERS` | Opcional. Solo si aparece `querySrv ECONNREFUSED` en Windows: `8.8.8.8,1.1.1.1` |

`cliente/.env`: `VITE_API_URL` se deja vacío en local (Vite redirige `/api` a `localhost:3000`).

En MongoDB Atlas, la IP del equipo debe estar permitida en *Network Access*.

## Rutas de la API

Todas responden JSON. Las rutas con sesión "Sí" responden 401 si no hay sesión iniciada.

| Método | Ruta | Sesión | Descripción | Respuestas |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/registro` | No | Crea un jugador `{ usuario, contrasena }` | 201, 400, 409 |
| POST | `/api/auth/login` | No | Inicia sesión | 200, 400, 401 |
| GET | `/api/auth/me` | Sí | Devuelve el jugador de la sesión | 200, 401 |
| POST | `/api/auth/logout` | No | Cierra la sesión | 204 (sin cuerpo) |
| POST | `/api/jugador/deposito` | Sí | Suma saldo `{ monto }` (entero de 1 a 1.000.000) | 200, 400 |
| POST | `/api/partidas` | Sí | Apuesta `{ juegoId, apuesta, eleccion }`; el servidor sortea y guarda la partida | 201, 400 |
| GET | `/api/partidas` | Sí | Lista las partidas del jugador (sin las eliminadas) | 200 |
| GET | `/api/partidas/:id` | Sí | Detalle de una partida propia | 200, 400, 403, 404 |
| PATCH | `/api/partidas/:id` | Sí | Edita el comentario `{ comentario }` (máx. 200) | 200, 400, 403, 404 |
| DELETE | `/api/partidas/:id` | Sí | Baja lógica (`oculta: true`) | 204, 400, 403, 404 |
| POST | `/api/partidas/dino/iniciar` | Sí | Descuenta la apuesta y sortea el punto de choque | 200, 400 |
| POST | `/api/partidas/dino/finalizar` | Sí | Registra el retiro `{ retiro }` y guarda la partida | 201, 400 |
| POST | `/api/partidas/blackjack/iniciar` | Sí | Descuenta la apuesta `{ apuesta }` y reparte; la casa muestra solo su primera carta | 200, 201, 400 |
| POST | `/api/partidas/blackjack/pedir` | Sí | Entrega una carta más al jugador | 200, 201, 400 |
| POST | `/api/partidas/blackjack/plantarse` | Sí | Juega la casa (pide hasta 17) y guarda la partida | 201, 400 |

En Blackjack, el mazo y las manos se guardan en la sesión del servidor. `iniciar` y `pedir` responden 201 cuando la mano termina altiro (Blackjack de entrada o el jugador se pasa de 21).

## Limitaciones conocidas

- **Dino:** el punto de choque (`crashPoint`) se sortea en el servidor, pero se envía al cliente al iniciar la partida (`/api/partidas/dino/iniciar`), porque la animación del juego lo necesita para saber cuándo cae el meteorito. Alguien que revise la respuesta en las herramientas del navegador podría verlo antes de retirarse. El servidor igual valida en `/dino/finalizar` que el retiro no supere el punto de choque guardado en la sesión, así que no se puede cobrar más de lo que salió.

## Despliegue

- URL (frontend y API): https://52-201-187-82.sslip.io
- Infraestructura: AWS EC2 con IP elástica, Nginx (HTTPS) y pm2; base de datos en MongoDB Atlas.
- Commit entregado (SHA): e6f35e4

## Pruebas

Ver [pruebas/PRUEBAS.md](pruebas/PRUEBAS.md).
