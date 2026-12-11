package pe.gob.grtc.comunicador.areas.mapper;

import pe.gob.grtc.comunicador.areas.dto.AreaResponse;
import pe.gob.grtc.comunicador.areas.entity.Area;

public final class AreaMapper {

    private AreaMapper() {
    }

    public static AreaResponse aResponse(Area area) {
        return new AreaResponse(area.getId(), area.getNombre());
    }
}
