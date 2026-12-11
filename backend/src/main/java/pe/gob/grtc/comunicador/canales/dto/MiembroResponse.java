package pe.gob.grtc.comunicador.canales.dto;

import pe.gob.grtc.comunicador.areas.dto.AreaResponse;

import java.time.LocalDateTime;

public record MiembroResponse(
        Long usuarioId,
        String nombres,
        String apellidos,
        AreaResponse area,
        LocalDateTime asignadoEn
) {
}
