package pe.gob.grtc.comunicador.canales.mapper;

import pe.gob.grtc.comunicador.areas.mapper.AreaMapper;
import pe.gob.grtc.comunicador.canales.dto.MiembroResponse;
import pe.gob.grtc.comunicador.canales.entity.CanalMiembro;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;

public final class CanalMiembroMapper {

    private CanalMiembroMapper() {
    }

    public static MiembroResponse aResponse(CanalMiembro miembro) {
        Usuario usuario = miembro.getUsuario();
        return new MiembroResponse(
                usuario.getId(),
                usuario.getNombres(),
                usuario.getApellidos(),
                AreaMapper.aResponse(usuario.getArea()),
                miembro.getAsignadoEn());
    }
}
