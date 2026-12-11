package pe.gob.grtc.comunicador.canales.dto;

public record CanalResponse(
        Long id,
        String nombre,
        String descripcion,
        Boolean activo
) {
}
