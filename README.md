# Comunicador GRTC-LL

Sistema de comunicación interna por voz (Push-to-Talk) para la Gerencia Regional de Transportes y Comunicaciones - La Libertad.

## Estructura

| Carpeta | Contenido | Tecnología |
|---|---|---|
| backend | API del sistema | Java 21, Spring Boot, SQL Server |
| panel-web | Panel de administración | React, TypeScript, Vite, Ant Design |
| app-movil | Aplicación Android e iOS | React Native, Expo |
| docs | Requisitos, diseño, informes y colección de Postman | — |

```
App móvil ─HTTP─→ API Spring Boot (8080) ─→ SQL Server (1433)
App móvil ─WebSocket/WebRTC─→ LiveKit (7880 TCP, 7881 TCP, 50000-60000 UDP)
Panel web ─HTTP─→ API Spring Boot (8080)
```

## Instalación desde cero (Windows 10/11, red local)

### 1. Requisitos

| Programa | Versión |
|---|---|
| JDK | 21 |
| SQL Server | 2022 Express, con autenticación SQL y TCP en el puerto 1433 |
| Node.js | 20 LTS o superior |
| LiveKit Server | 1.13.x para Windows (`livekit-server.exe`) |
| Android Studio | SDK de Android y un celular con depuración USB (Android 9 o superior) |

### 2. Base de datos

1. Crea la base `db_comunicador` y el usuario `db_user` con permisos de `db_owner`.
2. No ejecutes scripts a mano: Flyway crea las tablas y los datos iniciales al arrancar la API
   (`backend/src/main/resources/db/migration`).

### 3. Backend

1. Copia `backend/src/main/resources/application-local.properties.ejemplo` como `application-local.properties`
   y completa: `spring.datasource.url`, `spring.datasource.username`, `spring.datasource.password`, `app.jwt.secreto`,
   `livekit.api-key` y `livekit.api-secret`. Este archivo está en `.gitignore`: las contraseñas nunca van a Git.
2. En `backend\`: `mvnw.cmd clean test` (pruebas) y `mvnw.cmd spring-boot:run` (arranca en el puerto 8080).
3. Primer ingreso: usuario `admin`. Se pide cambiar la contraseña inicial.

### 4. Servidor de voz (LiveKit)

```
livekit-server.exe --dev --bind 0.0.0.0 --keys "<livekit.api-key>: <livekit.api-secret>"
```

Usa la misma clave y el mismo secreto de `application-local.properties`.

### 5. Firewall de Windows (CMD como administrador)

```
netsh advfirewall firewall add rule name="Comunicador API" dir=in action=allow protocol=TCP localport=8080
netsh advfirewall firewall add rule name="LiveKit TCP" dir=in action=allow protocol=TCP localport=7880,7881
netsh advfirewall firewall add rule name="LiveKit UDP" dir=in action=allow protocol=UDP localport=50000-60000
```

### 6. Panel web

1. Copia `panel-web/.env.ejemplo` como `panel-web/.env` y pon `VITE_API_URL=http://<IP-de-la-PC>:8080`.
2. En `panel-web\`: `npm install` y `npm run dev` (http://localhost:5173). Para producción: `npm run build` (carpeta `dist`).

### 7. App móvil

Ver [app-movil/README.md](app-movil/README.md).

## Seguridad (RNF-14, RNF-15, RNF-16)

- Contraseñas con BCrypt; acceso con JWT que vence.
- Audio: WebRTC cifra siempre el audio con DTLS-SRTP; LiveKit no permite desactivarlo. Se comprueba en
  `chrome://webrtc-internals` (Chrome en la PC, sala abierta) o en los registros de LiveKit (`DTLS` / `SRTP`).
- HTTPS y `wss://` para la API y LiveKit: pendiente de configurar (certificado local).
- Las conversaciones no se graban ni se almacenan (RN-09).

## Autora

Valera Flores Lesly - Prácticas preprofesionales, UPAO
