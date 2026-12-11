package pe.gob.grtc.comunicador.auth.dto;

import jakarta.validation.constraints.NotBlank;

public record LogoutRequest(
        @NotBlank(message = "El token de renovación es obligatorio")
        String refreshToken
) {
}
