package pe.gob.grtc.comunicador.presencia.dto;

import jakarta.validation.constraints.NotNull;
import pe.gob.grtc.comunicador.presencia.entity.EstadoVoz;

public record EstadoRequest(
        @NotNull(message = "El estado es obligatorio")
        EstadoVoz estado
) {
}
