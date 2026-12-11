# Canal+ (décodeur)

Controle su decodificador Canal+ UHD / G9 desde Gladys en la red local (sin nube).

## Instalación

En Gladys, abra **Integraciones**, luego la tienda de integraciones externas, busque **Canal+ (décodeur)** y haga clic en **Instalar**.

## Configuración

Introduzca la **Dirección del decodificador** (dirección IP en su red; resérvela en su router para que no cambie). El puerto y la ruta de comandos solo se cambian si su equipo usa otros. Haga clic en **Probar la conexión**.

> Importante: Canal+ no publica ninguna API local oficial. Esta integración envía las teclas del mando por HTTP al estilo de las cajas de operadores franceses. No se ha verificado en un G9 real: si la prueba falla, ajuste el puerto y la ruta e informe en una issue.

## Uso

El dispositivo **Canal+ decoder** ofrece un interruptor de encendido/espera (estado leído cada minuto) y un sensor «accesible».

## Escenas y paneles

- **Disparadores**: decodificador encendido o apagado (filtro por nuevo estado), decodificador inaccesible.
- **Acciones**: pulsar una tecla (encendido, volumen, canales, flechas, OK, atrás, menú, reproducir/pausa) y encender o apagar el decodificador (comprueba el resultado).
- **Widget** «Decodificador Canal+»: estado en directo, dirección y botones de encendido, silencio y volumen.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-canal-decodeur/issues).
