package pe.gob.grtc.comunicador.resumen.dto;

public record ResumenResponse(
        long totalCuentas,
        long cuentasActivas,
        long cuentasBloqueadas,
        long usuariosConectados,
        long canalesActivos
) {
}
