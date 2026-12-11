package pe.gob.grtc.comunicador.presencia.service;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.auth.dto.Origen;
import pe.gob.grtc.comunicador.presencia.component.PresenciaEnMemoria;
import pe.gob.grtc.comunicador.presencia.dto.UsuarioConectadoResponse;
import pe.gob.grtc.comunicador.presencia.entity.EstadoVoz;
import pe.gob.grtc.comunicador.presencia.entity.Sesion;
import pe.gob.grtc.comunicador.presencia.repository.SesionRepository;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.BinaryOperator;
import java.util.stream.Collectors;

@Service
public class PresenciaService {

    private final SesionRepository sesionRepository;
    private final UsuarioRepository usuarioRepository;
    private final PresenciaEnMemoria presenciaEnMemoria;

    public PresenciaService(SesionRepository sesionRepository, UsuarioRepository usuarioRepository,
                            PresenciaEnMemoria presenciaEnMemoria) {
        this.sesionRepository = sesionRepository;
        this.usuarioRepository = usuarioRepository;
        this.presenciaEnMemoria = presenciaEnMemoria;
    }

    @Transactional(readOnly = true)
    public List<UsuarioConectadoResponse> listarConectados() {
        Set<Long> ids = presenciaEnMemoria.usuariosConectados();
        if (ids.isEmpty()) return List.of();

        BinaryOperator<Sesion> masReciente = (a, b) -> a.getCreadoEn().isAfter(b.getCreadoEn()) ? a : b;
        Map<Long, Sesion> sesiones = sesionRepository.findActivas(LocalDateTime.now(), Origen.APP).stream()
                .filter(s -> ids.contains(s.getUsuario().getId()))
                .collect(Collectors.toMap(s -> s.getUsuario().getId(), s -> s, masReciente));

        return usuarioRepository.findAllById(ids).stream()
                .sorted(Comparator.comparing(u -> u.getApellidos() + " " + u.getNombres()))
                .map(u -> {
                    Sesion sesion = sesiones.get(u.getId());
                    Instant desde = presenciaEnMemoria.conectadoDesde(u.getId());
                    return new UsuarioConectadoResponse(
                            u.getId(),
                            u.getUsername(),
                            u.getNombres(),
                            u.getApellidos(),
                            u.getArea().getNombre(),
                            presenciaEnMemoria.obtenerEstado(u.getId()),
                            sesion != null ? sesion.getDispositivo() : null,
                            desde != null ? LocalDateTime.ofInstant(desde, ZoneId.systemDefault()) : null);
                })
                .toList();
    }

    public long contarConectados() {
        return presenciaEnMemoria.usuariosConectados().size();
    }

    public void registrarLatido(Long usuarioId) {
        presenciaEnMemoria.registrarLatido(usuarioId);
    }

    public void cambiarEstado(Long usuarioId, EstadoVoz estado) {
        presenciaEnMemoria.cambiarEstado(usuarioId, estado);
    }

    public EstadoVoz obtenerEstado(Long usuarioId) {
        return presenciaEnMemoria.obtenerEstado(usuarioId);
    }

    public EstadoVoz estadoDeclarado(Long usuarioId) {
        return presenciaEnMemoria.estadoDeclarado(usuarioId);
    }

    public void limpiar(Long usuarioId) {
        presenciaEnMemoria.limpiar(usuarioId);
    }
}
