package pe.gob.grtc.comunicador.canales.mapper;

import pe.gob.grtc.comunicador.canales.dto.CanalResponse;
import pe.gob.grtc.comunicador.canales.entity.Canal;

public final class CanalMapper {

    private CanalMapper() {
    }

    public static CanalResponse aResponse(Canal canal) {
        return new CanalResponse(canal.getId(), canal.getNombre(), canal.getDescripcion(), canal.getActivo());
    }
}
