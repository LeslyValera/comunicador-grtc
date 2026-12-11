-- =============================================================
-- V1__esquema_inicial.sql
-- Sistema de comunicación interna por voz - GRTC-LL
-- Motor: SQL Server 2022 Express
-- Crea el modelo de datos completo (etapas 1 a 7).
-- =============================================================

-- -------------------------------------------------------------
-- areas: áreas de la institución (RF-02)
-- -------------------------------------------------------------
CREATE TABLE areas (
    id              BIGINT IDENTITY(1,1) NOT NULL,
    nombre          NVARCHAR(100)        NOT NULL,
    creado_en       DATETIME2(0)         NOT NULL CONSTRAINT df_areas_creado_en DEFAULT SYSDATETIME(),
    actualizado_en  DATETIME2(0)         NULL,
    CONSTRAINT pk_areas PRIMARY KEY (id),
    CONSTRAINT uq_areas_nombre UNIQUE (nombre)
);

-- -------------------------------------------------------------
-- usuarios: cuentas del personal y de los administradores
-- RF-03, RF-04, RF-17, RF-18, RF-19, RF-21, RN-01, RN-02, RN-07
-- RNF-11 (contraseña cifrada), RNF-18 (bloqueo temporal)
-- -------------------------------------------------------------
CREATE TABLE usuarios (
    id                     BIGINT IDENTITY(1,1) NOT NULL,
    nombres                NVARCHAR(100)        NOT NULL,
    apellidos              NVARCHAR(100)        NOT NULL,
    area_id                BIGINT               NOT NULL,
    username               NVARCHAR(50)         NOT NULL,
    password_hash          NVARCHAR(100)        NOT NULL,
    rol                    NVARCHAR(20)         NOT NULL,
    estado                 NVARCHAR(20)         NOT NULL CONSTRAINT df_usuarios_estado DEFAULT N'ACTIVO',
    debe_cambiar_password  BIT                  NOT NULL CONSTRAINT df_usuarios_debe_cambiar DEFAULT 1,
    intentos_fallidos      INT                  NOT NULL CONSTRAINT df_usuarios_intentos DEFAULT 0,
    bloqueado_hasta        DATETIME2(0)         NULL,
    creado_en              DATETIME2(0)         NOT NULL CONSTRAINT df_usuarios_creado_en DEFAULT SYSDATETIME(),
    actualizado_en         DATETIME2(0)         NULL,
    CONSTRAINT pk_usuarios PRIMARY KEY (id),
    CONSTRAINT uq_usuarios_username UNIQUE (username),
    CONSTRAINT fk_usuarios_area FOREIGN KEY (area_id) REFERENCES areas (id),
    CONSTRAINT ck_usuarios_rol CHECK (rol IN (N'ADMINISTRADOR', N'USUARIO')),
    CONSTRAINT ck_usuarios_estado CHECK (estado IN (N'ACTIVO', N'BLOQUEADO')),
    CONSTRAINT ck_usuarios_intentos CHECK (intentos_fallidos >= 0)
);

CREATE INDEX ix_usuarios_area ON usuarios (area_id);

-- -------------------------------------------------------------
-- canales: canales de voz (RF-05, RF-20)
-- RN-08: un canal desactivado se conserva en la base de datos
-- -------------------------------------------------------------
CREATE TABLE canales (
    id              BIGINT IDENTITY(1,1) NOT NULL,
    nombre          NVARCHAR(100)        NOT NULL,
    descripcion     NVARCHAR(255)        NULL,
    activo          BIT                  NOT NULL CONSTRAINT df_canales_activo DEFAULT 1,
    creado_en       DATETIME2(0)         NOT NULL CONSTRAINT df_canales_creado_en DEFAULT SYSDATETIME(),
    actualizado_en  DATETIME2(0)         NULL,
    CONSTRAINT pk_canales PRIMARY KEY (id),
    CONSTRAINT uq_canales_nombre UNIQUE (nombre)
);

-- -------------------------------------------------------------
-- canal_miembros: qué usuarios pertenecen a cada canal
-- RF-06, RF-08, RF-09, RN-03
-- -------------------------------------------------------------
CREATE TABLE canal_miembros (
    canal_id     BIGINT        NOT NULL,
    usuario_id   BIGINT        NOT NULL,
    asignado_en  DATETIME2(0)  NOT NULL CONSTRAINT df_canal_miembros_asignado_en DEFAULT SYSDATETIME(),
    CONSTRAINT pk_canal_miembros PRIMARY KEY (canal_id, usuario_id),
    CONSTRAINT fk_canal_miembros_canal FOREIGN KEY (canal_id) REFERENCES canales (id),
    CONSTRAINT fk_canal_miembros_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

CREATE INDEX ix_canal_miembros_usuario ON canal_miembros (usuario_id);

-- -------------------------------------------------------------
-- registro_ingresos: cada intento de ingreso (RF-24, RF-25)
-- usuario_id es NULL cuando el nombre de usuario no existe
-- -------------------------------------------------------------
CREATE TABLE registro_ingresos (
    id                  BIGINT IDENTITY(1,1) NOT NULL,
    usuario_id          BIGINT               NULL,
    username_intentado  NVARCHAR(50)         NOT NULL,
    origen              NVARCHAR(10)         NOT NULL,
    dispositivo         NVARCHAR(150)        NULL,
    resultado           NVARCHAR(20)         NOT NULL,
    motivo              NVARCHAR(30)         NULL,
    fecha_hora          DATETIME2(0)         NOT NULL CONSTRAINT df_registro_ingresos_fecha DEFAULT SYSDATETIME(),
    CONSTRAINT pk_registro_ingresos PRIMARY KEY (id),
    CONSTRAINT fk_registro_ingresos_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    CONSTRAINT ck_registro_ingresos_origen CHECK (origen IN (N'APP', N'PANEL')),
    CONSTRAINT ck_registro_ingresos_resultado CHECK (resultado IN (N'EXITOSO', N'FALLIDO')),
    CONSTRAINT ck_registro_ingresos_motivo CHECK (motivo IS NULL OR motivo IN (
        N'CREDENCIALES_INVALIDAS', N'CUENTA_BLOQUEADA', N'BLOQUEO_TEMPORAL', N'ACCESO_DENEGADO'))
);

CREATE INDEX ix_registro_ingresos_fecha ON registro_ingresos (fecha_hora);
CREATE INDEX ix_registro_ingresos_usuario_fecha ON registro_ingresos (usuario_id, fecha_hora);

-- -------------------------------------------------------------
-- sesiones: sesiones abiertas de la aplicación y del panel
-- RF-16 (mantener sesión), RF-15 (cerrar sesión),
-- RF-19 (desconectar al bloquear la cuenta)
-- Se guarda solo el hash del token de refresco, nunca el token.
-- -------------------------------------------------------------
CREATE TABLE sesiones (
    id                   BIGINT IDENTITY(1,1) NOT NULL,
    usuario_id           BIGINT               NOT NULL,
    token_refresco_hash  NVARCHAR(64)         NOT NULL,
    origen               NVARCHAR(10)         NOT NULL,
    dispositivo          NVARCHAR(150)        NULL,
    creado_en            DATETIME2(0)         NOT NULL CONSTRAINT df_sesiones_creado_en DEFAULT SYSDATETIME(),
    expira_en            DATETIME2(0)         NOT NULL,
    revocado_en          DATETIME2(0)         NULL,
    CONSTRAINT pk_sesiones PRIMARY KEY (id),
    CONSTRAINT uq_sesiones_token UNIQUE (token_refresco_hash),
    CONSTRAINT fk_sesiones_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    CONSTRAINT ck_sesiones_origen CHECK (origen IN (N'APP', N'PANEL'))
);

CREATE INDEX ix_sesiones_usuario ON sesiones (usuario_id);

-- -------------------------------------------------------------
-- dispositivos_push: tokens para notificaciones push
-- RF-38 y RF-44 (alertas con la aplicación cerrada, RNF-30)
-- RF-42 y RF-43 en iOS (framework PushToTalk de Apple)
-- -------------------------------------------------------------
CREATE TABLE dispositivos_push (
    id              BIGINT IDENTITY(1,1) NOT NULL,
    usuario_id      BIGINT               NOT NULL,
    plataforma      NVARCHAR(10)         NOT NULL,
    tipo_token      NVARCHAR(10)         NOT NULL,
    token           NVARCHAR(512)        NOT NULL,
    actualizado_en  DATETIME2(0)         NOT NULL CONSTRAINT df_dispositivos_push_actualizado DEFAULT SYSDATETIME(),
    CONSTRAINT pk_dispositivos_push PRIMARY KEY (id),
    CONSTRAINT fk_dispositivos_push_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
    CONSTRAINT ck_dispositivos_push_plataforma CHECK (plataforma IN (N'ANDROID', N'IOS')),
    CONSTRAINT ck_dispositivos_push_tipo CHECK (tipo_token IN (N'FCM', N'APNS', N'PTT'))
);

CREATE INDEX ix_dispositivos_push_usuario ON dispositivos_push (usuario_id);
