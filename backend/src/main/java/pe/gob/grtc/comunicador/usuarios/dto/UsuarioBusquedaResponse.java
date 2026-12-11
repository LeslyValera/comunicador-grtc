package pe.gob.grtc.comunicador.usuarios.dto;

import pe.gob.grtc.comunicador.presencia.entity.EstadoVoz;

public record UsuarioBusquedaResponse(
        Long id,
        String nombreCompleto,
        String area,
        EstadoVoz estado
) {
}
