package pe.gob.grtc.comunicador.llamadas.dto;

import jakarta.validation.constraints.NotNull;

public record IniciarLlamadaRequest(
        @NotNull(message = "El destinatario es obligatorio")
        Long destinatarioId
) {
}
