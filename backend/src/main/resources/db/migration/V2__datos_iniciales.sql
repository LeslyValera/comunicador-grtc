-- =============================================================
-- V2__datos_iniciales.sql
-- Datos mínimos para poder ingresar al panel web por primera vez.
-- La contraseña inicial del administrador NO se guarda en el
-- repositorio; solo su hash BCrypt. Debe cambiarse en el primer
-- ingreso (debe_cambiar_password = 1, RF-17).
-- =============================================================

INSERT INTO areas (nombre)
VALUES (N'Área Funcional de Informática');

INSERT INTO usuarios (nombres, apellidos, area_id, username, password_hash, rol, estado, debe_cambiar_password)
SELECT N'Administrador',
       N'del Sistema',
       a.id,
       N'admin',
       N'$2a$10$UY2mjrFfe5Ed.L7qVzUiZ.GXKx160yHEl7Ed/qSDLcjahz3NeVbaq',
       N'ADMINISTRADOR',
       N'ACTIVO',
       1
FROM areas a
WHERE a.nombre = N'Área Funcional de Informática';
