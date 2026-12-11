package pe.gob.grtc.comunicador.usuarios.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;

public record UsuarioEditarRequest(
        @NotBlank(message = "Los nombres son obligatorios")
        @Size(max = 100, message = "Los nombres no pueden tener más de 100 caracteres")
        String nombres,

        @NotBlank(message = "Los apellidos son obligatorios")
        @Size(max = 100, message = "Los apellidos no pueden tener más de 100 caracteres")
        String apellidos,

        @NotNull(message = "El área es obligatoria")
        Long areaId,

        @NotNull(message = "El rol es obligatorio")
        Rol rol
) {
}
