package pe.gob.grtc.comunicador.voz.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import pe.gob.grtc.comunicador.common.exception.ConflictoException;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;
import pe.gob.grtc.comunicador.common.exception.ServicioNoDisponibleException;
import pe.gob.grtc.comunicador.voz.client.LiveKitClient;
import pe.gob.grtc.comunicador.voz.dto.TipoAviso;
import pe.gob.grtc.comunicador.voz.model.TurnoActivo;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class TurnoService {

    private static final Logger log = LoggerFactory.getLogger(TurnoService.class);
    static final String SIN_SERVIDOR_VOZ = "El servidor de voz no respondió. Intenta nuevamente";

    private final Object candado = new Object();
    private final Map<String, TurnoActivo> turnos = new HashMap<>();
    private final LiveKitClient liveKitClient;

    public TurnoService(LiveKitClient liveKitClient) {
        this.liveKitClient = liveKitClient;
    }

    public void tomar(String sala, Long usuarioId, String nombreCompleto, boolean esAdmin) {
        TurnoActivo nuevo = new TurnoActivo(usuarioId, nombreCompleto);
        TurnoActivo anterior;
        synchronized (candado) {
            anterior = turnos.get(sala);
            boolean otroHablando = anterior != null && !anterior.estaVencido()
                    && !anterior.getUsuarioId().equals(usuarioId);
            if (otroHablando && !esAdmin) {
                throw new ConflictoException(anterior.getNombreCompleto() + " está hablando");
            }
            turnos.put(sala, nuevo);
        }

        if (anterior != null && !anterior.getUsuarioId().equals(usuarioId)) {
            liveKitClient.actualizarPermisos(sala, anterior.getUsuarioId(), false);
            if (!anterior.estaVencido()) {
                liveKitClient.enviarDatos(sala, Map.of(
                        "tipo", TipoAviso.TURNO_REVOCADO.name(),
                        "sala", sala,
                        "usuarioId", anterior.getUsuarioId(),
                        "nombre", anterior.getNombreCompleto()));
            }
        }

        if (!liveKitClient.actualizarPermisos(sala, usuarioId, true)) {
            synchronized (candado) {
                turnos.remove(sala, nuevo);
            }
            throw new ServicioNoDisponibleException(SIN_SERVIDOR_VOZ);
        }
        liveKitClient.enviarDatos(sala, Map.of(
                "tipo", TipoAviso.TURNO_TOMADO.name(),
                "sala", sala,
                "usuarioId", usuarioId,
                "nombre", nombreCompleto));
    }

    public void renovar(String sala, Long usuarioId) {
        synchronized (candado) {
            TurnoActivo actual = turnos.get(sala);
            if (actual == null || !actual.getUsuarioId().equals(usuarioId) || actual.estaVencido()) {
                throw new RecursoNoEncontradoException("No tienes el turno activo en este canal");
            }
            actual.renovar();
        }
    }

    public void liberar(String sala, Long usuarioId) {
        TurnoActivo liberado;
        synchronized (candado) {
            TurnoActivo actual = turnos.get(sala);
            if (actual == null || !actual.getUsuarioId().equals(usuarioId)) return;
            liberado = turnos.remove(sala);
        }
        quitarTurno(sala, liberado);
    }

    public void liberarTodosDeUsuario(Long usuarioId) {
        Map<String, TurnoActivo> liberados = new HashMap<>();
        synchronized (candado) {
            turnos.entrySet().removeIf(e -> {
                if (!e.getValue().getUsuarioId().equals(usuarioId)) return false;
                liberados.put(e.getKey(), e.getValue());
                return true;
            });
        }
        liberados.forEach(this::quitarTurno);
    }

    public void liberarSala(String sala) {
        TurnoActivo liberado;
        synchronized (candado) {
            liberado = turnos.remove(sala);
        }
        if (liberado != null) quitarTurno(sala, liberado);
    }

    public Optional<TurnoActivo> turnoActual(String sala) {
        synchronized (candado) {
            TurnoActivo turno = turnos.get(sala);
            return (turno != null && !turno.estaVencido()) ? Optional.of(turno) : Optional.empty();
        }
    }

    @Scheduled(fixedRate = 2000)
    public void limpiarVencidos() {
        List<Map.Entry<String, TurnoActivo>> vencidos = new ArrayList<>();
        synchronized (candado) {
            turnos.entrySet().removeIf(e -> {
                if (!e.getValue().estaVencido()) return false;
                vencidos.add(Map.entry(e.getKey(), e.getValue()));
                return true;
            });
        }
        for (Map.Entry<String, TurnoActivo> e : vencidos) {
            log.debug("Turno vencido en sala {}", e.getKey());
            quitarTurno(e.getKey(), e.getValue());
        }
    }

    private void quitarTurno(String sala, TurnoActivo turno) {
        liveKitClient.actualizarPermisos(sala, turno.getUsuarioId(), false);
        liveKitClient.enviarDatos(sala, Map.of("tipo", TipoAviso.TURNO_LIBRE.name(), "sala", sala));
    }
}
