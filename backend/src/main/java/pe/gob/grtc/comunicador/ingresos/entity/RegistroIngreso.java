package pe.gob.grtc.comunicador.ingresos.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Convert;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import pe.gob.grtc.comunicador.auth.dto.Origen;
import pe.gob.grtc.comunicador.auth.dto.OrigenConverter;

import java.time.LocalDateTime;

@Entity
@Table(name = "registro_ingresos")
public class RegistroIngreso {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id")
    private Long usuarioId;

    @Column(name = "username_intentado", nullable = false, length = 50)
    private String usernameTentado;

    @Convert(converter = OrigenConverter.class)
    @Column(name = "origen", nullable = false, length = 10)
    private Origen origen;

    @Column(name = "dispositivo", length = 150)
    private String dispositivo;

    @Convert(converter = ResultadoIngresoConverter.class)
    @Column(name = "resultado", nullable = false, length = 20)
    private ResultadoIngreso resultado;

    @Convert(converter = MotivoIngresoConverter.class)
    @Column(name = "motivo", length = 30)
    private MotivoIngreso motivo;

    @Column(name = "fecha_hora", nullable = false, insertable = false, updatable = false)
    private LocalDateTime fechaHora;

    public RegistroIngreso() {
    }

    public Long getId() { return id; }
    public Long getUsuarioId() { return usuarioId; }
    public void setUsuarioId(Long usuarioId) { this.usuarioId = usuarioId; }
    public String getUsernameTentado() { return usernameTentado; }
    public void setUsernameTentado(String usernameTentado) { this.usernameTentado = usernameTentado; }
    public Origen getOrigen() { return origen; }
    public void setOrigen(Origen origen) { this.origen = origen; }
    public String getDispositivo() { return dispositivo; }
    public void setDispositivo(String dispositivo) { this.dispositivo = dispositivo; }
    public ResultadoIngreso getResultado() { return resultado; }
    public void setResultado(ResultadoIngreso resultado) { this.resultado = resultado; }
    public MotivoIngreso getMotivo() { return motivo; }
    public void setMotivo(MotivoIngreso motivo) { this.motivo = motivo; }
    public LocalDateTime getFechaHora() { return fechaHora; }
}
