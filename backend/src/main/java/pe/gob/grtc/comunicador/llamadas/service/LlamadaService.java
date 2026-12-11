package pe.gob.grtc.comunicador.llamadas.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.common.exception.AccesoDenegadoException;
import pe.gob.grtc.comunicador.common.exception.ConflictoException;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;
import pe.gob.grtc.comunicador.llamadas.dto.LlamadaResponse;
import pe.gob.grtc.comunicador.llamadas.model.EstadoLlamada;
import pe.gob.grtc.comunicador.llamadas.model.LlamadaEnCurso;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;
import pe.gob.grtc.comunicador.voz.client.LiveKitClient;
import pe.gob.grtc.comunicador.voz.dto.TipoAviso;
import pe.gob.grtc.comunicador.voz.service.TurnoService;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class LlamadaService {

    private static final Logger log = LoggerFactory.getLogger(LlamadaService.class);
    private static final int SEGUNDOS_TIMEOUT_PENDIENTE = 30;

    private final Object candado = new Object();
    private final Map<Long, LlamadaEnCurso> llamadas = new HashMap<>();
    private final AtomicLong contadorId = new AtomicLong(1);

    private final UsuarioRepository usuarioRepository;
    private final LiveKitClient liveKitClient;
    private final TurnoService turnoService;

    public LlamadaService(UsuarioRepository usuarioRepository, LiveKitClient liveKitClient,
                          TurnoService turnoService) {
        this.usuarioRepository = usuarioRepository;
        this.liveKitClient = liveKitClient;
        this.turnoService = turnoService;
    }

    @Transactional(readOnly = true)
    public LlamadaResponse iniciar(Long iniciadorId, Long destinatarioId) {
        if (iniciadorId.equals(destinatarioId)) {
            throw new IllegalArgumentException("No puedes llamarte a ti mismo");
        }
        Usuario iniciador = usuarioRepository.findById(iniciadorId).orElseThrow();
        Usuario destinatario = usuarioRepository.findById(destinatarioId)
                .filter(u -> u.getEstado() == EstadoUsuario.ACTIVO)
                .orElseThrow(() -> new RecursoNoEncontradoException("El destinatario no existe o no está activo"));

        String nombreIniciador = iniciador.getNombres() + " " + iniciador.getApellidos();
        LlamadaEnCurso llamada;
        synchronized (candado) {
            if (tieneLlamada(iniciador.getId())) {
                throw new ConflictoException("Ya tienes una llamada en curso");
            }
            if (tieneLlamada(destinatario.getId())) {
                throw new ConflictoException(destinatario.getNombres() + " está en otra llamada");
            }
            llamada = new LlamadaEnCurso(contadorId.getAndIncrement(), iniciador.getId(),
                    nombreIniciador, destinatario.getId());
            llamadas.put(llamada.getId(), llamada);
        }

        liveKitClient.enviarDatos("usuario-" + destinatario.getId(), Map.of(
                "tipo", TipoAviso.LLAMADA_ENTRANTE.name(),
                "llamadaId", llamada.getId(),
                "remitenteId", iniciador.getId(),
                "remitente", nombreIniciador,
                "area", iniciador.getArea().getNombre()));
        return new LlamadaResponse(llamada.getId(), EstadoLlamada.PENDIENTE);
    }

    public LlamadaResponse aceptar(Long llamadaId, Long usuarioId) {
        LlamadaEnCurso llamada;
        synchronized (candado) {
            llamada = obtener(llamadaId);
            if (llamada.getDestinatarioId() != usuarioId) {
                throw new AccesoDenegadoException("No eres el destinatario de esta llamada");
            }
            if (llamada.getEstado() != EstadoLlamada.PENDIENTE) {
                throw new ConflictoException("La llamada ya no está disponible");
            }
            llamada.setEstado(EstadoLlamada.ACTIVA);
        }
        liveKitClient.enviarDatos("usuario-" + llamada.getIniciadorId(), Map.of(
                "tipo", TipoAviso.LLAMADA_ACEPTADA.name(), "llamadaId", llamadaId));
        return new LlamadaResponse(llamadaId, EstadoLlamada.ACTIVA);
    }

    public void rechazar(Long llamadaId, Long usuarioId) {
        LlamadaEnCurso llamada;
        synchronized (candado) {
            llamada = obtener(llamadaId);
            if (llamada.getDestinatarioId() != usuarioId) {
                throw new AccesoDenegadoException("No eres el destinatario de esta llamada");
            }
            if (llamada.getEstado() != EstadoLlamada.PENDIENTE) {
                throw new ConflictoException("La llamada ya no está disponible");
            }
            llamada.setEstado(EstadoLlamada.RECHAZADA);
            llamadas.remove(llamadaId);
        }
        liveKitClient.enviarDatos("usuario-" + llamada.getIniciadorId(), Map.of(
                "tipo", TipoAviso.LLAMADA_RECHAZADA.name(), "llamadaId", llamadaId));
    }

    public void finalizar(Long llamadaId, Long usuarioId) {
        LlamadaEnCurso llamada;
        synchronized (candado) {
            llamada = obtener(llamadaId);
            if (!llamada.esParticipante(usuarioId)) {
                throw new AccesoDenegadoException("No eres participante de esta llamada");
            }
            quitar(llamada);
        }
        cerrarEnLiveKit(llamada);
    }

    public void finalizarDeUsuario(Long usuarioId) {
        List<LlamadaEnCurso> cerradas;
        synchronized (candado) {
            cerradas = llamadas.values().stream().filter(l -> l.esParticipante(usuarioId)).toList();
            cerradas.forEach(this::quitar);
        }
        cerradas.forEach(this::cerrarEnLiveKit);
    }

    public void validarParticipante(Long llamadaId, Long usuarioId) {
        synchronized (candado) {
            LlamadaEnCurso llamada = obtener(llamadaId);
            if (!llamada.esParticipante(usuarioId)) {
                throw new AccesoDenegadoException("No eres participante de esta llamada");
            }
            if (llamada.getEstado() != EstadoLlamada.ACTIVA) {
                throw new AccesoDenegadoException("La llamada no está activa");
            }
        }
    }

    @Scheduled(fixedRate = 5000)
    public void cancelarPendientesVencidas() {
        LocalDateTime limite = LocalDateTime.now().minusSeconds(SEGUNDOS_TIMEOUT_PENDIENTE);
        List<LlamadaEnCurso> vencidas;
        synchronized (candado) {
            vencidas = llamadas.values().stream()
                    .filter(l -> l.getEstado() == EstadoLlamada.PENDIENTE && l.getCreadaEn().isBefore(limite))
                    .toList();
            vencidas.forEach(this::quitar);
        }
        vencidas.forEach(l -> {
            log.debug("Llamada {} cancelada por tiempo de espera", l.getId());
            cerrarEnLiveKit(l);
        });
    }

    private LlamadaEnCurso obtener(Long id) {
        LlamadaEnCurso llamada = llamadas.get(id);
        if (llamada == null) throw new RecursoNoEncontradoException("La llamada no existe");
        return llamada;
    }

    private boolean tieneLlamada(Long usuarioId) {
        return llamadas.values().stream().anyMatch(l -> l.esParticipante(usuarioId)
                && (l.getEstado() == EstadoLlamada.PENDIENTE || l.getEstado() == EstadoLlamada.ACTIVA));
    }

    private void quitar(LlamadaEnCurso llamada) {
        llamada.setEstado(EstadoLlamada.FINALIZADA);
        llamadas.remove(llamada.getId());
    }

    private void cerrarEnLiveKit(LlamadaEnCurso llamada) {
        String sala = "llamada-" + llamada.getId();
        turnoService.liberarSala(sala);
        Map<String, Object> aviso = Map.of("tipo", TipoAviso.LLAMADA_FINALIZADA.name(), "llamadaId", llamada.getId());
        liveKitClient.enviarDatos("usuario-" + llamada.getIniciadorId(), aviso);
        liveKitClient.enviarDatos("usuario-" + llamada.getDestinatarioId(), aviso);
        liveKitClient.removerParticipante(sala, llamada.getIniciadorId());
        liveKitClient.removerParticipante(sala, llamada.getDestinatarioId());
    }
}
