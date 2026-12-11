package pe.gob.grtc.comunicador.voz.model;

import java.time.Instant;

public class TurnoActivo {

    private static final long SEGUNDOS_VENCIMIENTO = 10;

    private final Long usuarioId;
    private final String nombreCompleto;
    private volatile Instant renovadoEn;

    public TurnoActivo(Long usuarioId, String nombreCompleto) {
        this.usuarioId = usuarioId;
        this.nombreCompleto = nombreCompleto;
        this.renovadoEn = Instant.now();
    }

    public Long getUsuarioId() { return usuarioId; }
    public String getNombreCompleto() { return nombreCompleto; }
    public Instant getRenovadoEn() { return renovadoEn; }

    public void renovar() {
        this.renovadoEn = Instant.now();
    }

    public boolean estaVencido() {
        return Instant.now().isAfter(renovadoEn.plusSeconds(SEGUNDOS_VENCIMIENTO));
    }
}
