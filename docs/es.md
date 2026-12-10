# Element Call

Abre una videollamada desde el timbre: la integración crea una sala privada de Jitsi Meet o Element Call y te da su enlace.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Element Call** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Elija el **servicio de vídeo** (Jitsi Meet o Element Call) y la dirección de su servidor. Los valores por defecto apuntan a servidores públicos; para un uso totalmente local, aloje Jitsi Meet o Element Call en su red e introduzca su dirección (http o https). Se añade un sufijo aleatorio a cada nombre de sala, así que un enlace no se puede adivinar. La integración no hace ninguna llamada de red: solo construye enlaces. El botón **Generar un enlace de prueba** muestra uno.

## Uso

Añada el dispositivo **Video intercom** desde la pestaña Descubrimiento. Encenderlo abre una llamada y publica el enlace en su texto **Call link**; apagarlo termina la llamada.

## Escenas y paneles

- **Disparador** _Videollamada iniciada_: se emite cuando una persona abre una llamada desde el interruptor o el widget (variables: `url`, `room`, `provider`).
- **Acción** _Iniciar videollamada_: crea una sala y devuelve `url`, `room` y `provider`, para enviarlos a los móviles con una acción de mensaje. Escena típica: timbre pulsado, iniciar videollamada, enviar el enlace. No emite ningún disparador, para evitar bucles.
- **Acción** _Terminar la videollamada_: olvida el enlace actual (salida `ended`).
- **Widget** _Videoportero_: estado de la llamada, enlace y botones para iniciar o terminar. El botón _Unirse_ requiere un servidor https; si no, copie el enlace mostrado.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-element-call-jitsi-interphone-video/issues).
