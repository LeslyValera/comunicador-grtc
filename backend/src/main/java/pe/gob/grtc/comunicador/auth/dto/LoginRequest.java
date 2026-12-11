package pe.gob.grtc.comunicador.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record LoginRequest(
        @NotBlank(message = "El usuario es obligatorio")
        String username,

        @NotBlank(message = "La contraseña es obligatoria")
        String password,

        @NotNull(message = "El origen es obligatorio")
        Origen origen,

        String dispositivo
) {
}
