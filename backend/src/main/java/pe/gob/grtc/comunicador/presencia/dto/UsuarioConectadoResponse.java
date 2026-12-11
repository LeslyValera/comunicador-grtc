package pe.gob.grtc.comunicador.presencia.dto;

import pe.gob.grtc.comunicador.presencia.entity.EstadoVoz;

import java.time.LocalDateTime;

public record UsuarioConectadoResponse(
        Long usuarioId,
        String username,
        String nombres,
        String apellidos,
        String area,
        EstadoVoz estadoVoz,
        String dispositivo,
        LocalDateTime conectadoDesde
) {
}
