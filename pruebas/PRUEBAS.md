# Registro de pruebas

Los campos «obtenido», «evidencia» y «commit» se llenan al ejecutar las pruebas. Las capturas van en `pruebas/evidencia/`. Si algo falla, se anota como fallo.

## P-01. Registro válido

| Campo | Detalle |
| --- | --- |
| Precondición | API y cliente corriendo; el usuario no existe. |
| Pasos | 1. Ir a /registro. 2. Llenar usuario, contraseña y confirmación válidos. 3. Pulsar Crear cuenta. |
| Resultado esperado | Se crea el usuario y se va a /login. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-02. Registro con usuario repetido

| Campo | Detalle |
| --- | --- |
| Precondición | El usuario ya existe. |
| Pasos | 1. Ir a /registro. 2. Usar el mismo usuario. 3. Pulsar Crear cuenta. |
| Resultado esperado | Aparece «Ese usuario ya existe» bajo el campo. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-03. Login válido

| Campo | Detalle |
| --- | --- |
| Precondición | Existe un usuario registrado. |
| Pasos | 1. Ir a /login. 2. Escribir usuario y contraseña correctos. |
| Resultado esperado | Se va a / y el encabezado muestra el saldo. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-04. Login inválido

| Campo | Detalle |
| --- | --- |
| Precondición | Existe un usuario registrado. |
| Pasos | 1. Ir a /login. 2. Escribir una contraseña incorrecta. |
| Resultado esperado | Aparece «Usuario o contraseña incorrectos». |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-05. Sesión al recargar

| Campo | Detalle |
| --- | --- |
| Precondición | Sesión iniciada. |
| Pasos | 1. Ir a /historial. 2. Recargar la página. |
| Resultado esperado | La sesión sigue y se ve el historial. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-06. Logout

| Campo | Detalle |
| --- | --- |
| Precondición | Sesión iniciada. |
| Pasos | 1. Pulsar Cerrar sesión. 2. Escribir /historial en la barra. |
| Resultado esperado | Se redirige a /login. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-07. CRUD: crear y ver partida

| Campo | Detalle |
| --- | --- |
| Precondición | Sesión iniciada con saldo. |
| Pasos | 1. Hacer una apuesta. 2. Ir a /historial. 3. Anotar el _id. |
| Resultado esperado | La partida aparece en el historial y en Atlas con el mismo _id. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-08. CRUD: editar comentario

| Campo | Detalle |
| --- | --- |
| Precondición | Existe una partida. |
| Pasos | 1. En /historial pulsar Editar comentario. 2. Escribir un texto y guardar. |
| Resultado esperado | La fila muestra el comentario nuevo y el _id no cambia. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-09. CRUD: eliminar partida

| Campo | Detalle |
| --- | --- |
| Precondición | Existe una partida. |
| Pasos | 1. En /historial pulsar Eliminar. 2. Confirmar. |
| Resultado esperado | La API responde 204, la fila desaparece y ya no está en Atlas. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-10. Apuesta negativa

| Campo | Detalle |
| --- | --- |
| Precondición | Colección de Postman y sesión válida. |
| Pasos | 1. Enviar a la API una apuesta de -500. |
| Resultado esperado | La API responde 400 y el saldo en Atlas no cambia. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-11. Acceso sin sesión

| Campo | Detalle |
| --- | --- |
| Precondición | Sin sesión. |
| Pasos | 1. Hacer GET /api/partidas sin sesión. |
| Resultado esperado | La API responde 401. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-12. Partida de otro usuario

| Campo | Detalle |
| --- | --- |
| Precondición | Dos usuarios; el segundo con sesión iniciada. |
| Pasos | 1. Editar la partida del primer usuario con la sesión del segundo. |
| Resultado esperado | La API responde 403. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-13. Persistencia

| Campo | Detalle |
| --- | --- |
| Precondición | Existe una partida con comentario. |
| Pasos | 1. Anotar _id y comentario. 2. Reiniciar solo Express. 3. Consultar de nuevo. |
| Resultado esperado | La partida sigue igual. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |

## P-14. Depósito

| Campo | Detalle |
| --- | --- |
| Precondición | Sesión iniciada. |
| Pasos | 1. Depositar 10000. 2. Probar 0, -5 y 1500.5. |
| Resultado esperado | Con 10000 sube el saldo; los otros muestran error y no cambian el saldo. |
| Resultado obtenido |  |
| Evidencia |  |
| Commit |  |
