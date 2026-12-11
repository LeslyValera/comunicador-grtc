package pe.gob.grtc.comunicador.canales.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
public class CanalMiembroId implements Serializable {

    @Column(name = "canal_id", nullable = false)
    private Long canalId;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    public CanalMiembroId() {
    }

    public CanalMiembroId(Long canalId, Long usuarioId) {
        this.canalId = canalId;
        this.usuarioId = usuarioId;
    }

    public Long getCanalId() {
        return canalId;
    }

    public Long getUsuarioId() {
        return usuarioId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof CanalMiembroId otro)) {
            return false;
        }
        return Objects.equals(canalId, otro.canalId) && Objects.equals(usuarioId, otro.usuarioId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(canalId, usuarioId);
    }
}
