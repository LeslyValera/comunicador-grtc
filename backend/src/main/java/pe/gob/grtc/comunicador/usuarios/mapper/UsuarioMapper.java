package pe.gob.grtc.comunicador.usuarios.mapper;

import pe.gob.grtc.comunicador.areas.mapper.AreaMapper;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioResponse;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;

public final class UsuarioMapper {

    private UsuarioMapper() {
    }

    public static UsuarioResponse aResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNombres(),
                usuario.getApellidos(),
                AreaMapper.aResponse(usuario.getArea()),
                usuario.getUsername(),
                usuario.getRol(),
                usuario.getEstado(),
                usuario.getDebeCambiarPassword());
    }
}
