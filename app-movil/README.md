# App móvil — Comunicador GRTC-LL

Aplicación Android (Expo SDK 58, development build, Expo Router) para comunicarse por voz
con Push-to-Talk en canales cerrados.

## Estructura de carpetas

```
app-movil/
├── modules/servicio-voz/     Módulo nativo de Android (servicio en primer plano)
└── src/
    ├── app/                  Solo rutas de Expo Router: cada archivo reexporta una pantalla
    ├── features/             Una carpeta por función de la app
    │   ├── auth/             api · hooks · components · screens (Login, CambiarPassword)
    │   ├── canales/          api · hooks · components · screens (Canales, Canal, Miembros)
    │   ├── voz/              nucleo (GestorVoz, GestorLlamada, SalaVoz, ControlTurno) · hooks · components · services
    │   ├── llamadas/         api · screens (Llamada, LlamadaEntrante)
    │   ├── alertas/          api · components (ModalAlerta)
    │   ├── personas/         api · screens (Personas)
    │   ├── perfil/           api · screens (Perfil)
    │   └── presencia/        api · hooks · constants (estados Disponible/Ocupado)
    └── shared/
        ├── theme/            Colores, espacios, tipografía, radios y sombras
        ├── ui/               Componentes reutilizables (Avatar, Boton, Tarjeta, BarraSuperior...)
        ├── utils/            Funciones de apoyo (iniciales, cronómetro)
        ├── api/              Cliente HTTP
        └── config/           Variables de entorno
```

Cada pantalla y cada componente es una carpeta con dos archivos:

```
CanalScreen/
├── index.tsx    Vista y lógica de la pantalla
└── styles.ts    Solo estilos, usando los tokens de shared/theme
```

Reglas: ningún color, tamaño de letra ni espacio se escribe a mano; todo sale de `@/shared/theme`.
Las importaciones usan los alias `@/` (carpeta `src/`) y `@modules/` (carpeta `modules/`).

## Arquitectura

```
Celular ──HTTP──→ API Spring Boot (puerto 8080): login, canales, turnos, tokens de voz
Celular ──WebSocket──→ LiveKit (puerto 7880): audio de cada sala "canal-{id}" y avisos de la sala "usuario-{id}"
```

La API decide quién habla: entrega tokens con `canPublish = false` y concede el permiso
de publicar solo a quien tiene el turno.

## 1. Levantar LiveKit

En la PC del servidor (Windows), desde la carpeta del binario de LiveKit Server:

```
livekit-server.exe --dev --bind 0.0.0.0 --keys "<livekit.api-key>: <livekit.api-secret>"
```

`<valor de livekit.api-secret>` es el mismo secreto configurado en
`backend/src/main/resources/application-local.properties`. No lo escribas en este archivo ni en Git.

## 2. Levantar el backend

Desde `backend\`: `mvnw.cmd spring-boot:run`.

## 3. Configurar la app

Copia `.env.example` como `.env` y pon la IP de la PC del backend:

```
EXPO_PUBLIC_API_URL=http://<IP-de-la-PC>:8080
```

## 4. Compilar e instalar (development build)

Desde `app-movil\`, con el celular conectado por USB y la depuración USB activa:

```
npx expo run:android
```

Para trabajar después solo con Metro: `npx expo start --dev-client`.

Rutas largas en Windows: el plugin `plugins/compilacion-cxx-corta.js` (registrado en `app.json`) hace que el C++
de la app y de las librerías se compile en `C:\Users\<usuario>\.cxx\` y activa `CMAKE_OBJECT_PATH_MAX`. Sin él,
la compilación falla con "ninja: error: mkdir" o "Filename longer than 260 characters". Se aplica solo en cada prebuild.
Las dependencias se instalan siempre con `npx expo install <paquete>`.

Después de cambiar `app.json` o el módulo `modules/servicio-voz` (permisos, fuentes, servicio) hay que volver a compilar
con `npx expo run:android`; los cambios solo de JavaScript se ven al recargar.

## Audio

- Salida: audífonos Bluetooth, luego audífonos con cable y, si no hay ninguno, el altavoz. Cambia sola al conectarlos.
- Android 12 o superior pide el permiso "Dispositivos cercanos" (Bluetooth) la primera vez.
- Al presionar el botón el celular vibra cuando ya se transmite. En Metro aparece
  `[voz] retardo al hablar: turno X ms, micrófono transmitiendo a los Y ms` para medir el retardo (RNF-01).

## iOS (RNF-18)

`app.json` ya tiene el permiso de micrófono y el audio en segundo plano, y la app configura la sesión de audio de iOS.
Falta compilar: requiere una Mac con Xcode o EAS Build con una cuenta de desarrollador de Apple, y el plugin de LiveKit
para Expo (inicializa el audio en iOS). El servicio en primer plano y el botón de la notificación son solo de Android.
