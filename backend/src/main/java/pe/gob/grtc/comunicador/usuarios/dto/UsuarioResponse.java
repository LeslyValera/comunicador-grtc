package pe.gob.grtc.comunicador.usuarios.dto;

import pe.gob.grtc.comunicador.areas.dto.AreaResponse;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;

public record UsuarioResponse(
        Long id,
        String nombres,
        String apellidos,
        AreaResponse area,
        String username,
        Rol rol,
        EstadoUsuario estado,
        Boolean debeCambiarPassword
) {
}
