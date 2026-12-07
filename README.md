# Ruitbot

Bot de Discord en español, renovado desde el prototipo Glitch de 2021. Arquitectura modular en Node.js 20+, discord.js 14 y Express; comandos slash separados de su registro/despliegue. El endpoint HTTP se conserva para health checks de hosting.

## Estado del proyecto

### Actualizaciones
- Cliente Discord, catálogo de comandos, despliegue slash, configuración y servicio HTTP organizados en módulos independientes dentro de `src/`.
- Validación centralizada de variables, apagado ordenado, pruebas automatizadas y workflow de CI en GitHub Actions.
- Imagen Docker mínima con usuario no root.

### Incidencias y correcciones
- Se sustituye discord.js 13 y el prefijo antiguo `rtv!` por discord.js 14 y comandos slash.
- Se eliminan dependencias NSFW/deprecadas que no eran necesarias para el alcance seguro del bot.
- La moderación valida servidor, permisos y jerarquía de roles; las confirmaciones sensibles de moderación se limitan al moderador cuando corresponde.
- `/aviso` envía un DM y confirma el resultado; no es un sistema persistente de puntos/advertencias.

### Correcciones del sitio
- Se retira la página estática de demostración “Dreams” y los recursos Glitch obsoletos. Ruitbot queda como servicio de bot, no como sitio web de contenido.
- Se conserva `GET /` como comprobación simple y se añade `GET /health` para orquestadores.

## Arquitectura

```text
src/
├── index.js                       # composición, ciclo de vida y apagado
├── config.js                      # validación de variables de entorno
├── commands/
│   ├── index.js                   # registro y catálogo slash
│   ├── fun.js                     # comandos lúdicos
│   └── moderation.js              # moderación y controles de roles
├── discord/
│   ├── client.js                  # cliente y despacho de interacciones
│   └── register-commands.js       # sincronización explícita con Discord REST
└── http/server.js                 # Express y health check
scripts/deploy-commands.js         # publicación manual de slash commands
```

## Comandos

- `/ayuda` — lista de comandos.
- `/ping` — conectividad y latencia.
- `/bola8 pregunta` — respuesta aleatoria.
- `/abrazo persona`, `/beso persona`, `/pat persona` — interacciones amistosas.
- `/kick persona [razon]` — expulsión, permiso `Kick Members`.
- `/ban persona [razon]` — baneo, permiso `Ban Members`.
- `/limpiar cantidad` — elimina 1–100 mensajes recientes, permiso `Manage Messages`.
- `/aviso persona razon` — intenta notificar por DM, permiso `Moderate Members`.

Discord aplica permisos predeterminados y el bot verifica que su rol —y el rol del moderador— esté por encima del usuario en kick/ban. Para acciones efectivas, los permisos también deben estar concedidos al rol de Ruitbot y su rol debe estar ubicado adecuadamente. `/aviso` no persiste historial. El bot no publica contenido sexual explícito ni gore.

## Configuración de Discord

1. Crea una aplicación y un bot en el [Discord Developer Portal](https://discord.com/developers/applications).
2. Guarda de forma segura el token del bot y copia el **Application ID**. Nunca subas el token al repositorio.
3. Invita el bot a tu servidor usando scopes `bot` y `applications.commands`. Concede solo los permisos necesarios: ver canales, enviar mensajes/embeds, leer historial y los permisos de moderación que vayas a usar.
4. Copia `.env.example` a `.env` para desarrollo local, o configura estas variables como secretos en tu proveedor:

```env
DISCORD_TOKEN=token_del_bot
DISCORD_CLIENT_ID=application_id
# Opcional: despliegue inmediato de comandos en un servidor de pruebas
DISCORD_GUILD_ID=id_del_servidor
PORT=3000
```

`DISCORD_CLIENT_ID` y `DISCORD_GUILD_ID` se validan como IDs de Discord. No actives intents privilegiados: Ruitbot usa solo el intent `Guilds` y comandos de interacción.

## Instalar, probar y ejecutar

Requiere Node.js 20 o superior.

```bash
npm ci
npm test
npm run check
npm run deploy:commands
npm start
```

La sincronización de comandos es un paso deliberado y separado del arranque: usa el ID de servidor de prueba para una propagación rápida; omítelo para publicar los comandos globalmente, cuya propagación puede tardar. Ejecuta `npm run deploy:commands` tras añadir o cambiar definiciones de comandos. Usa `npm run dev` para desarrollo con reinicio al cambiar archivos.

## Health checks y Docker

- `GET /` — confirma que Ruitbot está atendiendo.
- `GET /health` — JSON con `status`, conexión del bot y segundos activo.

```bash
docker build -t ruitbot .
docker run --env-file .env -p 3000:3000 ruitbot
```

El Dockerfile usa etapas separadas para dependencias y runtime, instala solo dependencias de producción y ejecuta como usuario no root. `.dockerignore` excluye credenciales, `.git` y dependencias locales. Configura secretos fuera de la imagen. GitHub Actions ejecuta pruebas y sintaxis en push/pull request a `main`.

## Desplegar en Render

El repositorio incluye `render.yaml`, un Blueprint que crea un Background Worker con Docker, sincroniza los comandos slash antes de cada despliegue y despliega desde `main` solo cuando los checks de GitHub Actions pasan.

1. En Render, crea una cuenta y conecta GitHub con acceso a `RuitzoLIVE/Ruitbot`.
2. En el Dashboard, elige **New → Blueprint**, selecciona `RuitzoLIVE/Ruitbot` y la rama `main`, revisa el servicio `ruitbot` y aplica el Blueprint.
3. Cuando Render solicite los secretos marcados para sincronización, introduce `DISCORD_TOKEN` y `DISCORD_CLIENT_ID`. No los guardes en el YAML ni en GitHub. Tras crearlo, puedes añadir `DISCORD_GUILD_ID` desde la pestaña **Environment** si quieres registrar primero los comandos solo en un servidor de prueba; si lo omites, se registran globalmente.
4. Despliega. `preDeployCommand` ejecutará `npm run deploy:commands`; luego el contenedor iniciará con `node src/index.js`. En **Logs**, confirma que aparezca `Ruitbot conectado como ...`.
5. Invita la aplicación a tu servidor de Discord con los scopes `bot` y `applications.commands` y concede los permisos mínimos que requieran los comandos.

El Blueprint usa el plan mínimo de Background Worker de Render (`0.5c-512mb`). **Los Background Workers no tienen plan gratuito en Render**; este servicio persistente puede generar cargos según precios y uso vigentes. No hace falta dominio público para el bot. Los Web Services gratuitos de Render pueden suspenderse por inactividad y no son una opción fiable para mantener una conexión Gateway continua.

Para aplicar cambios de infraestructura declarados en `render.yaml`, sincroniza el Blueprint desde Render. Los cambios en el código de `main` se despliegan automáticamente después de que el workflow de CI pase.
