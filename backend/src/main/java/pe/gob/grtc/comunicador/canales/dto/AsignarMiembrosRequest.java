package pe.gob.grtc.comunicador.canales.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record AsignarMiembrosRequest(
        @NotEmpty(message = "Seleccione al menos una persona")
        List<@NotNull(message = "El identificador de la persona es obligatorio") Long> usuarioIds
) {
}
