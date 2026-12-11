package pe.gob.grtc.comunicador.canales.dto;

import pe.gob.grtc.comunicador.areas.dto.AreaResponse;
import pe.gob.grtc.comunicador.presencia.entity.EstadoVoz;

import java.time.LocalDateTime;

public record MiembroConEstadoResponse(
        Long usuarioId,
        String nombres,
        String apellidos,
        AreaResponse area,
        EstadoVoz estado,
        LocalDateTime asignadoEn
) {
}
