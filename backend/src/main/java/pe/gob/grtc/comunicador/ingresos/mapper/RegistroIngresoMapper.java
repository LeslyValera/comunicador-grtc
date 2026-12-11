package pe.gob.grtc.comunicador.ingresos.mapper;

import pe.gob.grtc.comunicador.ingresos.dto.RegistroIngresoResponse;
import pe.gob.grtc.comunicador.ingresos.entity.RegistroIngreso;
import pe.gob.grtc.comunicador.ingresos.entity.ResultadoIngreso;

public final class RegistroIngresoMapper {

    private RegistroIngresoMapper() {
    }

    public static RegistroIngresoResponse aResponse(RegistroIngreso r) {
        String resultadoNominal = r.getResultado() == ResultadoIngreso.EXITOSO
                ? "EXITOSO"
                : (r.getMotivo() != null ? r.getMotivo().name() : "FALLIDO");
        return new RegistroIngresoResponse(
                r.getId(),
                r.getFechaHora(),
                r.getUsernameTentado(),
                r.getOrigen() != null ? r.getOrigen().name() : null,
                r.getDispositivo(),
                resultadoNominal
        );
    }
}
