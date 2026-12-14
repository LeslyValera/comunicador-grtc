# Guía de despliegue — Comunicador GRTC-LL (etapa 1)

Esta guía es para la persona que instala el sistema en el servidor de la GRTC-LL.
Explica qué se instala, en qué orden y qué datos tiene que inventar quien despliega.

> **Regla de oro:** ninguna contraseña viene en el repositorio. Quien despliega
> crea contraseñas y claves **nuevas** para el servidor y las guarda en el servidor.
> Nunca se suben a GitHub ni se envían por chat o correo.

En los ejemplos se usa `comunicador.grtc.gob.pe` como dirección del sistema y
`C:\comunicador\` como carpeta de instalación. Reemplazarlos por los reales.

---

## 0. Qué se instala

| # | Pieza | Para qué | Puerto interno |
|---|---|---|---|
| 1 | SQL Server (2019 o superior) | Base de datos | 1433 |
| 2 | Java 21 + backend (`.jar`) | API | 8080 |
| 3 | LiveKit (servidor de voz) | Voz en tiempo real | 7880, 7881/TCP, 7882/UDP |
| 4 | Panel web (archivos estáticos) | Panel del administrador | — |
| 5 | Caddy (o Nginx) | HTTPS/WSS y publicar el panel | 80, 443 |

**No se instala Redis**: el sistema todavía no lo usa (está previsto para una etapa posterior).

Para compilar se necesita además, en cualquier PC: Git, Java 21 (JDK) y Node.js 20 o superior.

### Datos que se piden antes de empezar (a Informática)

- Dirección (dominio) del sistema, por ejemplo `comunicador.grtc.gob.pe`, y un subdominio para la voz, por ejemplo `voz.comunicador.grtc.gob.pe`.
- Si el servidor será accesible desde internet o solo desde la red interna (define el certificado HTTPS, ver paso 6).
- IP del servidor.

---

## 1. Descargar el proyecto

```powershell
git clone https://github.com/LeslyValera/comunicador-grtc.git
```

---

## 2. Base de datos (SQL Server)

1. Instalar SQL Server con **autenticación mixta** (Windows + SQL Server) y el protocolo **TCP/IP habilitado** en el puerto 1433 (SQL Server Configuration Manager).
2. En SQL Server Management Studio, ejecutar (cambiando la contraseña por una **nueva**):

```sql
CREATE DATABASE db_comunicador;
GO
CREATE LOGIN db_user WITH PASSWORD = 'CONTRASEÑA_NUEVA_DE_LA_BASE';
GO
USE db_comunicador;
CREATE USER db_user FOR LOGIN db_user;
ALTER ROLE db_owner ADD MEMBER db_user;
GO
```

No se crean tablas a mano: el backend las crea solo la primera vez (Flyway, migraciones V1 y V2),
incluida la cuenta `admin` (ver paso 8).

---

## 3. Servidor de voz (LiveKit)

1. Descargar `livekit-server` desde https://github.com/livekit/livekit/releases (versión para el sistema operativo del servidor).
2. Generar un par de claves **nuevas**:

```powershell
.\livekit-server.exe generate-keys
```

   Muestra un `API Key` y un `API Secret`. Anotarlos: se usan en este paso y en el paso 4.

3. Crear `C:\comunicador\livekit\livekit.yaml`:

```yaml
port: 7880
rtc:
  tcp_port: 7881
  udp_port: 7882
  use_external_ip: false   # true si el servidor está detrás de NAT y se usa desde internet
keys:
  API_KEY_GENERADA: API_SECRET_GENERADO
```

4. Ejecutar:

```powershell
.\livekit-server.exe --config C:\comunicador\livekit\livekit.yaml
```

> No usar `--dev` en el servidor: ese modo tiene claves conocidas por todos.

---

## 4. Backend (API)

1. Compilar el `.jar` (dentro de `backend\`):

```powershell
.\mvnw.cmd clean package
```

   Resultado: `backend\target\comunicador-0.1.0.jar`. Copiarlo a `C:\comunicador\backend\`.

2. Copiar la plantilla `backend\application-local.properties.ejemplo` a
   `C:\comunicador\backend\application-local.properties` (**mismo nombre, sin `.ejemplo`, junto al `.jar`**).

3. Completar los valores:

| Dato | Qué poner |
|---|---|
| `spring.datasource.password` | La contraseña creada en el paso 2 |
| `app.jwt.secreto` | Un texto aleatorio nuevo (ver abajo cómo generarlo) |
| `app.cors.origenes` | `https://comunicador.grtc.gob.pe` |
| `livekit.url-publica` | `wss://voz.comunicador.grtc.gob.pe` |
| `livekit.url-api` | `http://localhost:7880` |
| `livekit.api-key` / `livekit.api-secret` | Las claves generadas en el paso 3 |

   Generar el secreto JWT en PowerShell:

```powershell
$b = New-Object byte[] 48; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)
```

4. Ejecutar **desde esa carpeta** (para que encuentre el archivo de configuración):

```powershell
cd C:\comunicador\backend
java -jar comunicador-0.1.0.jar
```

   La primera vez crea las tablas. Si falta un dato o una contraseña está mal, se detiene
   con un mensaje de error que lo indica.

5. Para que arranque solo al encender el servidor, registrarlo como servicio de Windows
   (por ejemplo con NSSM) o como tarea programada. Lo mismo para LiveKit y Caddy.

---

## 5. Panel web

1. Dentro de `panel-web\`, copiar `.env.ejemplo` a `.env` y poner la dirección pública:

```
VITE_API_URL=https://comunicador.grtc.gob.pe
```

2. Compilar:

```powershell
npm install
npm run build
```

3. Copiar el contenido de `panel-web\dist\` a `C:\comunicador\panel\`.

---

## 6. HTTPS con Caddy

Caddy publica el panel, la API y la voz con HTTPS. Crear `C:\comunicador\caddy\Caddyfile`:

```
comunicador.grtc.gob.pe {
    handle /api/* {
        reverse_proxy localhost:8080
    }
    handle {
        root * C:\comunicador\panel
        try_files {path} /index.html
        file_server
    }
}

voz.comunicador.grtc.gob.pe {
    reverse_proxy localhost:7880
}
```

Ejecutar: `caddy run --config C:\comunicador\caddy\Caddyfile`

**Certificado:**
- **Con acceso desde internet** (dominio público apuntando al servidor): Caddy obtiene el certificado de Let's Encrypt automáticamente. Requiere los puertos 80 y 443 abiertos.
- **Solo red interna:** usar el certificado de la institución, agregando dentro de cada bloque
  `tls C:\ruta\certificado.crt C:\ruta\clave.key`. Ese certificado debe ser de confianza en los celulares.

---

## 7. Firewall

Abrir hacia los usuarios (red interna o internet, según el caso):

| Puerto | Protocolo | Para |
|---|---|---|
| 80 | TCP | Certificado Let's Encrypt (solo si se usa) |
| 443 | TCP | Panel, API y voz (WSS) |
| 7881 | TCP | Audio de LiveKit (respaldo) |
| 7882 | UDP | Audio de LiveKit |

Los puertos 8080, 7880 y 1433 **no** se abren: solo se usan dentro del servidor.

---

## 8. Primer ingreso al panel

1. Abrir `https://comunicador.grtc.gob.pe`.
2. Ingresar con el usuario `admin` y la **contraseña inicial**, que entrega la desarrolladora
   en persona (no está en el repositorio).
3. El sistema obliga a cambiarla en ese primer ingreso. Desde ahí, solo la conoce Informática.

---

## 9. Al terminar: avisar a la desarrolladora

Enviar solo la dirección pública: `https://comunicador.grtc.gob.pe` (y la de voz).
Con eso ella genera el APK final de la aplicación móvil. **No** se envía ninguna contraseña.

---

## Resumen: qué contraseña existe y quién la tiene

| Contraseña o clave | La crea | Se guarda en | La conoce |
|---|---|---|---|
| Contraseña de `db_user` (SQL Server) | Quien despliega (paso 2) | `application-local.properties` del servidor | Informática |
| Secreto JWT | Quien despliega (paso 4) | `application-local.properties` del servidor | Nadie necesita recordarlo |
| API Key / Secret de LiveKit | Quien despliega (paso 3) | `livekit.yaml` y `application-local.properties` | Informática |
| Contraseña inicial de `admin` | Ya existe (migración V2) | Base de datos (cifrada) | La desarrolladora la entrega; se cambia en el primer ingreso |
| Llave de firma del APK | La desarrolladora, al final | Archivo `.keystore` | Jefe de Informática (copia de respaldo) |
