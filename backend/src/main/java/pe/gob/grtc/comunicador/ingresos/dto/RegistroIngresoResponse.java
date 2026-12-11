package pe.gob.grtc.comunicador.ingresos.dto;

import java.time.LocalDateTime;

public record RegistroIngresoResponse(
        Long id,
        LocalDateTime fechaHora,
        String usernameTentado,
        String origen,
        String dispositivo,
        String resultado
) {
}
