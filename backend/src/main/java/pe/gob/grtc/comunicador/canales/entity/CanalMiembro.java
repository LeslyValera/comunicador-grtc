package pe.gob.grtc.comunicador.canales.entity;

import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.Table;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;

import java.time.LocalDateTime;

@Entity
@Table(name = "canal_miembros")
public class CanalMiembro {

    @EmbeddedId
    private CanalMiembroId id;

    @MapsId("canalId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "canal_id", nullable = false)
    private Canal canal;

    @MapsId("usuarioId")
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(name = "asignado_en", nullable = false, insertable = false, updatable = false)
    private LocalDateTime asignadoEn;

    public CanalMiembro() {
    }

    public CanalMiembro(Canal canal, Usuario usuario) {
        this.id = new CanalMiembroId(canal.getId(), usuario.getId());
        this.canal = canal;
        this.usuario = usuario;
    }

    public CanalMiembroId getId() {
        return id;
    }

    public Canal getCanal() {
        return canal;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public LocalDateTime getAsignadoEn() {
        return asignadoEn;
    }
}
