package pe.gob.grtc.comunicador.usuarios.dto;

import pe.gob.grtc.comunicador.presencia.entity.EstadoVoz;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;

public record PerfilResponse(
        Long id,
        String nombres,
        String apellidos,
        String username,
        String area,
        Rol rol,
        EstadoVoz estado
) {
}
