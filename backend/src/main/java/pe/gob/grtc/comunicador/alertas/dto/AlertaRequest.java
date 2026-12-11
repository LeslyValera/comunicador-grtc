package pe.gob.grtc.comunicador.alertas.dto;

import jakarta.validation.constraints.NotNull;

public record AlertaRequest(
        @NotNull(message = "El destinatario es obligatorio")
        Long destinatarioId
) {
}
