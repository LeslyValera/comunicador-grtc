package pe.gob.grtc.comunicador.llamadas.model;

import java.time.LocalDateTime;

public class LlamadaEnCurso {

    private final long id;
    private final long iniciadorId;
    private final String nombreIniciador;
    private final long destinatarioId;
    private volatile EstadoLlamada estado;
    private final LocalDateTime creadaEn;

    public LlamadaEnCurso(long id, long iniciadorId, String nombreIniciador, long destinatarioId) {
        this.id = id;
        this.iniciadorId = iniciadorId;
        this.nombreIniciador = nombreIniciador;
        this.destinatarioId = destinatarioId;
        this.estado = EstadoLlamada.PENDIENTE;
        this.creadaEn = LocalDateTime.now();
    }

    public long getId() { return id; }
    public long getIniciadorId() { return iniciadorId; }
    public String getNombreIniciador() { return nombreIniciador; }
    public long getDestinatarioId() { return destinatarioId; }
    public EstadoLlamada getEstado() { return estado; }
    public void setEstado(EstadoLlamada estado) { this.estado = estado; }
    public LocalDateTime getCreadaEn() { return creadaEn; }

    public boolean esParticipante(long usuarioId) {
        return iniciadorId == usuarioId || destinatarioId == usuarioId;
    }
}
