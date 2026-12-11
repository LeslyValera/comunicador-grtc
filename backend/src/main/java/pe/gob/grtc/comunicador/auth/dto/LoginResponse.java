package pe.gob.grtc.comunicador.auth.dto;

import pe.gob.grtc.comunicador.usuarios.entity.Rol;

public record LoginResponse(
        String token,
        Rol rol,
        String nombres,
        Boolean debeCambiarPassword,
        String refreshToken
) {
}
