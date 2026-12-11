package pe.gob.grtc.comunicador.voz.dto;

import jakarta.validation.constraints.NotNull;

public record TokenVozRequest(
        @NotNull(message = "El tipo de sala es obligatorio")
        TipoSala tipo,

        Long id
) {
}
