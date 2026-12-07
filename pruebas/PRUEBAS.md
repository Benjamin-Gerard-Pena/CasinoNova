# Registro de pruebas

Los campos «obtenido», «evidencia» y «commit» se llenan al ejecutar las pruebas. Las capturas van en `pruebas/evidencia/`. Si algo falla, se anota como fallo.

## P-01. Registro válido

| Campo | Detalle |
| --- | --- |
| Precondición | API y cliente corriendo; el usuario no existe. |
| Pasos | 1. Ir a /registro. 2. Llenar usuario, contraseña y confirmación válidos. 3. Pulsar Crear cuenta. |
| Resultado esperado | Se crea el usuario y se va a /login. |
| Resultado obtenido | Correcto. Se registra `prueba7` con contraseña y confirmación válidas y la app redirige a /login. (06-12-2026) |
| Evidencia | `evidencia/P-01-registro-formulario.png` (formulario lleno), `evidencia/P-01-registro-resultado.png` (redirección a /login) |
| Commit | `2661d0c` |

## P-02. Registro con usuario repetido

| Campo | Detalle |
| --- | --- |
| Precondición | El usuario ya existe. |
| Pasos | 1. Ir a /registro. 2. Usar el mismo usuario. 3. Pulsar Crear cuenta. |
| Resultado esperado | Aparece «Ese usuario ya existe» bajo el campo. |
| Resultado obtenido | Correcto. Al registrar `prueba2`, que ya existe, aparece «Ese usuario ya existe» bajo el campo Usuario y se queda en /registro. (06-12-2026) |
| Evidencia | `evidencia/P-02-usuario-repetido.png` |
| Commit | `2661d0c` |

## P-03. Login válido

| Campo | Detalle |
| --- | --- |
| Precondición | Existe un usuario registrado. |
| Pasos | 1. Ir a /login. 2. Escribir usuario y contraseña correctos (`prueba1` / `password123`). |
| Resultado esperado | Se va a / y el encabezado muestra el saldo. |
| Resultado obtenido | Correcto. Redirige a / (Juegos) y el encabezado muestra «Saldo: $859.622 CLP» y el botón «Cerrar sesión». (06-12-2026) |
| Evidencia | `evidencia/P-03-login-valido.png` (formulario), `evidencia/P-03-login-valido-resultado.png` (después de entrar) |
| Commit | `e50440c` |

## P-04. Login inválido

| Campo | Detalle |
| --- | --- |
| Precondición | Existe un usuario registrado. |
| Pasos | 1. Ir a /login. 2. Escribir `prueba1` con una contraseña incorrecta. |
| Resultado esperado | Aparece «Usuario o contraseña incorrectos». |
| Resultado obtenido | Correcto. Aparece «Usuario o contraseña incorrectos» bajo el formulario, se queda en /login y no se inicia sesión (el encabezado sigue mostrando «Iniciar sesión»). (06-12-2026) |
| Evidencia | `evidencia/P-04-login-invalido.png` |
| Commit | `e50440c` |

## P-05. Sesión al recargar

| Campo | Detalle |
| --- | --- |
| Precondición | Sesión iniciada. |
| Pasos | 1. Ir a /historial. 2. Recargar la página. |
| Resultado esperado | La sesión sigue y se ve el historial. |
| Resultado obtenido | Correcto. Al recargar /historial se ve «Cargando...» mientras se consulta la sesión y luego el historial completo, con el saldo $857.500 y «Cerrar sesión» en el encabezado. No pide iniciar sesión de nuevo. (06-12-2026) |
| Evidencia | `evidencia/P-05-recarga-historial.png` (durante la recarga), `evidencia/P-05-recarga-historial-resultado.png` (después) |
| Commit | `2661d0c` |

## P-06. Logout

| Campo | Detalle |
| --- | --- |
| Precondición | Sesión iniciada. |
| Pasos | 1. Pulsar Cerrar sesión. 2. Escribir /historial en la barra. |
| Resultado esperado | Se redirige a /login. |
| Resultado obtenido | Correcto. Después de cerrar sesión, al escribir /historial en la barra la app redirige a /login y el encabezado muestra «Iniciar sesión» en vez del saldo. (06-12-2026) |
| Evidencia | `evidencia/P-06-logout-redirige.png` (/historial escrito en la barra), `evidencia/P-06-logout-redirige-resultado.png` (redirigido a /login) |
| Commit | `2661d0c` |

## P-07. CRUD: crear y ver partida

| Campo | Detalle |
| --- | --- |
| Precondición | Sesión iniciada con saldo (`prueba1`). |
| Pasos | 1. Hacer una apuesta en Ruleta, Slots y Dino. 2. Ir a /historial. 3. Consultar GET /api/partidas y anotar los _id. |
| Resultado esperado | El servidor sortea el resultado, actualiza el saldo y la partida aparece en el historial y en la API con su _id. |
| Resultado obtenido | Correcto. Ruleta: apuesta $20.000 a rojo, salió el 16 rojo, GANADO, premio $40.000, saldo $951.822 → $971.822 (_id `6b15e9871137d855bc309700`). Slots: apuesta $60.000, PERDIDO, premio $0 (_id `6b15e9941137d855bc309701`). Dino: apuesta $60.000, retiro en 1,13x con meteorito en 1,25x, GANADO, premio $67.800 (_id `6b15e9aa1137d855bc309703`). Las 3 aparecen en /historial y en la API con los mismos datos. (06-12-2026) |
| Evidencia | `evidencia/P-07-ruleta-antes.png`, `evidencia/P-07-ruleta-resultado.png`, `evidencia/P-07-slots-antes.png`, `evidencia/P-07-slots-resultado.png`, `evidencia/P-07-dino-antes.png`, `evidencia/P-07-dino-resultado.png`, `evidencia/P-07-historial.png`, `evidencia/P-13-antes-reinicio-api.txt` (respuesta de la API con los _id) |
| Commit | `e50440c` |

## P-08. CRUD: editar comentario

| Campo | Detalle |
| --- | --- |
| Precondición | Existe una partida. |
| Pasos | 1. En /historial pulsar Editar comentario. 2. Escribir un texto y guardar. |
| Resultado esperado | La fila muestra el comentario nuevo y el _id no cambia. |
| Resultado obtenido | Correcto. En la partida de Dino de $2.500 (_id `6b15f9fb99f0803cca3889e5`) se guarda el comentario «prueba 1234» y aparece en la columna Comentario. Las demás filas no cambian. (06-12-2026) |
| Evidencia | `evidencia/P-08-antes.png`, `evidencia/P-08-despues.png` |
| Commit | `2661d0c` |

## P-09. CRUD: eliminar partida

| Campo | Detalle |
| --- | --- |
| Precondición | Existe una partida. |
| Pasos | 1. En /historial pulsar Eliminar. 2. Confirmar. |
| Resultado esperado | La API responde 204 y la fila desaparece del historial. En Atlas la partida sigue, pero con `oculta: true` (baja lógica). |
| Resultado obtenido | Correcto. Se elimina la partida de Ruleta de $20.000 (_id `6b15e9871137d855bc309700`, la de P-07) después de confirmar el diálogo «¿Eliminar esta partida?». La fila desaparece del historial y GET /api/partidas/6b15e9871137d855bc309700 responde 404, porque quedó con `oculta: true`. (06-12-2026) |
| Evidencia | `evidencia/P-09-antes.png` (diálogo de confirmación), `evidencia/P-09-despues.png` (historial sin la fila) |
| Commit | `2661d0c` |

## P-10. Apuesta negativa

| Campo | Detalle |
| --- | --- |
| Precondición | Sesión válida en `servidor/pruebas/pruebas.http`. |
| Pasos | 1. GET /api/auth/me y anotar el saldo. 2. POST /api/partidas con `{ "juegoId": "ruleta", "apuesta": -500, "eleccion": "rojo" }`. 3. GET /api/auth/me otra vez. |
| Resultado esperado | La API responde 400 con el mensaje de apuesta inválida y el saldo no cambia. |
| Resultado obtenido | Correcto. Saldo antes: $857.500. La apuesta de -500 responde 400 «La apuesta debe ser un número entero entre 1000 y 500000». Saldo después: $857.500 (no cambió). (06-12-2026) |
| Evidencia | `evidencia/P-10-saldo-antes.png`, `evidencia/P-10-apuesta-negativa.png`, `evidencia/P-10-saldo-despues.png` |
| Commit | `2661d0c` |

## P-11. Acceso sin sesión

| Campo | Detalle |
| --- | --- |
| Precondición | Sin sesión (en `pruebas.http`, ejecutar antes «cerrar sesion»). |
| Pasos | 1. Ejecutar «cerrar sesion» (POST /api/auth/logout). 2. GET /api/partidas («ver historial»). |
| Resultado esperado | El logout responde 204 y borra la cookie. Después, GET /api/partidas responde 401 «Debes iniciar sesion». |
| Resultado obtenido | Correcto. El logout responde 204 No Content y la cookie `connect.sid` queda vacía y expirada. Luego GET /api/partidas responde 401 Unauthorized con `{"error": "Debes iniciar sesion"}`. (06-12-2026) |
| Evidencia | `evidencia/P-11-sin-sesion.png` (logout 204), `evidencia/P-11-sin-sesion-historial.png` (GET /api/partidas 401) |
| Commit | `2661d0c` |

## P-12. Partida de otro usuario

| Campo | Detalle |
| --- | --- |
| Precondición | Dos usuarios (`prueba1` y `prueba3`); sesión iniciada con `prueba3` en `pruebas.http`. |
| Pasos | 1. PATCH /api/partidas/6b15f9fb99f0803cca3889e5 (partida de `prueba1`, la de P-08) con `{ "comentario": "intento" }`. 2. DELETE a la misma partida. |
| Resultado esperado | Ambas responden 403 y la partida de `prueba1` no cambia (sigue con el comentario «prueba 1234»). |
| Resultado obtenido | Correcto. Login como `prueba3` (200, _id `6b0f4d4111c4d5d8b3829ffe`). PATCH a la partida `6b15f9fb99f0803cca3889e5` de `prueba1` responde 403 «No tienes permiso para editar esta partida»; DELETE responde 403 «No tienes permiso para eliminar esta partida». La partida sigue visible para `prueba1` con el comentario «prueba 1234». (06-12-2026) |
| Evidencia | `evidencia/P-12-login-prueba3.png`, `evidencia/P-12-sin-permiso-403.png` (PATCH), `evidencia/P-12-sin-permiso-eliminar-403.png` (DELETE) |
| Commit | `2661d0c` |

## P-13. Persistencia

| Campo | Detalle |
| --- | --- |
| Precondición | Existen partidas guardadas de `prueba1` (las de P-07). |
| Pasos | 1. GET /api/partidas y anotar _id, valores y saldo. 2. Detener Express (Ctrl+C) y volver a iniciarlo (`npm run dev`), sin tocar la base. 3. Consultar de nuevo la API y /historial. |
| Resultado esperado | Las partidas y el saldo siguen iguales. |
| Resultado obtenido | Correcto. Antes (20:07) y después (20:18) del reinicio la API devuelve las mismas 3 partidas con los mismos _id (`6b15e9aa…703`, `6b15e9941…701`, `6b15e9871…700`), valores y saldo posterior $859.622. La sesión también siguió activa, porque se guarda en MongoDB. (06-12-2026) |
| Evidencia | `evidencia/P-13-antes-reinicio-api.txt`, `evidencia/P-13-servidor-detenido.png`, `evidencia/P-13-servidor-iniciado.png`, `evidencia/P-13-despues-reinicio.png`, `evidencia/P-13-despues-historial.png` |
| Commit | `e50440c` |

## P-14. Depósito

| Campo | Detalle |
| --- | --- |
| Precondición | Sesión iniciada. |
| Pasos | En /billetera: 1. Depositar 10000. 2. Intentar depositar 0. En `pruebas.http`: 3. POST /api/jugador/deposito con `-5` y con `1500.5`. |
| Resultado esperado | Con 10000 el saldo sube en $10.000. Con 0 aparece un error en pantalla. La API responde 400 a -5 y 1500.5. En ningún caso inválido cambia el saldo. (La Billetera no deja escribir signos ni decimales, por eso esos valores se prueban directo en la API.) |
| Resultado obtenido | Correcto. En /billetera, el depósito de 10000 sube el saldo de $857.500 a $867.500 y muestra «Depósito realizado.». Con 0 aparece «Ingresa un monto mayor que 0 y como máximo 1.000.000.» y no se llama a la API. En la API, -5 (22:04:03) y 1500.5 (22:04:45) responden 400 «El monto debe ser un numero entero entre 1 y 1.000.000». El saldo no cambió: la siguiente operación (mano de Blackjack de $10.000, P-15) parte desde $867.500 y deja $857.500. (06-12-2026) |
| Evidencia | `evidencia/P-14-deposito-antes.png`, `evidencia/P-14-deposito-valido.png`, `evidencia/P-14-monto-cero.png`, `evidencia/P-14-api-negativo.png` (-5), `evidencia/P-14-api-decimal.png` (1500.5) |
| Commit | `2661d0c` |

## P-15. Blackjack

| Campo | Detalle |
| --- | --- |
| Precondición | Sesión iniciada con saldo. |
| Pasos | 1. Ir a /jugar/blackjack y repartir con una apuesta válida. 2. Pedir carta o plantarse hasta terminar la mano. 3. Ir a /historial. 4. En `pruebas.http`, POST /api/partidas/blackjack/pedir sin una mano activa. |
| Resultado esperado | El servidor reparte y decide el resultado; la segunda carta de la casa se ve recién al terminar. El saldo se actualiza y la partida aparece en el historial. Pedir carta sin mano activa responde 400. |
| Resultado obtenido | Correcto. Primera mano ($10.000): la casa tuvo Blackjack de entrada (Q♥ A♣) y la mano terminó sola, «La casa tiene Blackjack.», premio $0, saldo $867.500 → $857.500. Segunda mano ($10.000): mientras se juega, la casa muestra solo J♥ y una carta boca abajo (saldo ya descontado: $847.500). El jugador pidió cartas hasta 17 y se plantó; la casa sacó J♥ 3♥ 8♥ = 21, «17 contra 21. Gana la casa.», premio $0. Las dos partidas aparecen en /historial como blackjack $10.000 PERDIDO. Pedir carta sin mano activa responde 400 «No hay una mano de Blackjack activa». (06-12-2026) |
| Evidencia | `evidencia/P-15-casa-blackjack-de-entrada.png` (primera mano), `evidencia/P-15-jugando.png` (carta oculta), `evidencia/P-15-resultado.png`, `evidencia/P-15-historial.png`, `evidencia/P-15-pedir-sin-mano.png` (400) |
| Commit | `2661d0c` |
