package pe.gob.grtc.comunicador.usuarios.service;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.scheduling.TaskScheduler;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import pe.gob.grtc.comunicador.areas.entity.Area;
import pe.gob.grtc.comunicador.areas.service.AreaService;
import pe.gob.grtc.comunicador.canales.repository.CanalMiembroRepository;
import pe.gob.grtc.comunicador.common.dto.PaginaResponse;
import pe.gob.grtc.comunicador.common.exception.RecursoDuplicadoException;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;
import pe.gob.grtc.comunicador.llamadas.service.LlamadaService;
import pe.gob.grtc.comunicador.presencia.service.PresenciaService;
import pe.gob.grtc.comunicador.presencia.service.SesionService;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioBusquedaResponse;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioCrearRequest;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioEditarRequest;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioResponse;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.mapper.UsuarioMapper;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;
import pe.gob.grtc.comunicador.voz.client.LiveKitClient;
import pe.gob.grtc.comunicador.voz.dto.TipoAviso;
import pe.gob.grtc.comunicador.voz.service.TurnoService;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class UsuarioService {

    static final String USERNAME_DUPLICADO = "El nombre de usuario ya existe";
    static final String NO_ENCONTRADA = "La cuenta no existe";
    static final String NO_PUEDE_BLOQUEARSE = "No puede bloquearse a sí mismo";
    static final String PASSWORD_INCORRECTA = "La contraseña actual es incorrecta";

    private static final int MAX_INTENTOS = 5;
    private static final int MINUTOS_BLOQUEO = 15;
    private static final Duration ESPERA_EXPULSION = Duration.ofMillis(1500);

    private final UsuarioRepository usuarioRepository;
    private final AreaService areaService;
    private final PasswordEncoder passwordEncoder;
    private final SesionService sesionService;
    private final PresenciaService presenciaService;
    private final LiveKitClient liveKitClient;
    private final TurnoService turnoService;
    private final CanalMiembroRepository canalMiembroRepository;
    private final LlamadaService llamadaService;
    private final TaskScheduler taskScheduler;

    public UsuarioService(UsuarioRepository usuarioRepository, AreaService areaService,
                          PasswordEncoder passwordEncoder, SesionService sesionService,
                          PresenciaService presenciaService, LiveKitClient liveKitClient,
                          TurnoService turnoService, CanalMiembroRepository canalMiembroRepository,
                          LlamadaService llamadaService, TaskScheduler taskScheduler) {
        this.llamadaService = llamadaService;
        this.taskScheduler = taskScheduler;
        this.usuarioRepository = usuarioRepository;
        this.areaService = areaService;
        this.passwordEncoder = passwordEncoder;
        this.sesionService = sesionService;
        this.presenciaService = presenciaService;
        this.liveKitClient = liveKitClient;
        this.turnoService = turnoService;
        this.canalMiembroRepository = canalMiembroRepository;
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar() {
        return usuarioRepository.findAll(Sort.by("apellidos", "nombres")).stream()
                .map(UsuarioMapper::aResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public PaginaResponse<UsuarioResponse> buscar(String texto, Long areaId, Rol rol,
                                                   EstadoUsuario estado, int page, int size) {
        Specification<Usuario> spec = construirEspecificacion(texto, areaId, rol, estado);
        Pageable pageable = PageRequest.of(page, size, Sort.by("apellidos", "nombres"));
        return PaginaResponse.de(
                usuarioRepository.findAll(spec, pageable).map(UsuarioMapper::aResponse)
        );
    }

    @Transactional(readOnly = true)
    public UsuarioResponse obtener(Long id) {
        return UsuarioMapper.aResponse(obtenerEntidad(id));
    }

    @Transactional(readOnly = true)
    public Usuario obtenerEntidad(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(NO_ENCONTRADA));
    }

    @Transactional
    public UsuarioResponse registrar(UsuarioCrearRequest request) {
        String username = request.username().strip();
        if (usuarioRepository.existsByUsername(username)) {
            throw new RecursoDuplicadoException(USERNAME_DUPLICADO);
        }
        Area area = areaService.obtenerEntidad(request.areaId());

        Usuario usuario = new Usuario();
        usuario.setNombres(request.nombres().strip());
        usuario.setApellidos(request.apellidos().strip());
        usuario.setArea(area);
        usuario.setUsername(username);
        usuario.setPasswordHash(passwordEncoder.encode(request.password()));
        usuario.setRol(request.rol());

        return UsuarioMapper.aResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioResponse editar(Long id, UsuarioEditarRequest request) {
        Usuario usuario = obtenerEntidad(id);
        Area area = areaService.obtenerEntidad(request.areaId());

        usuario.setNombres(request.nombres().strip());
        usuario.setApellidos(request.apellidos().strip());
        usuario.setArea(area);
        usuario.setRol(request.rol());
        usuario.setActualizadoEn(LocalDateTime.now());

        return UsuarioMapper.aResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public void cambiarPasswordAdmin(Long id, String nuevaPassword) {
        Usuario usuario = obtenerEntidad(id);
        usuario.setPasswordHash(passwordEncoder.encode(nuevaPassword));
        usuario.setDebeCambiarPassword(true);
        usuario.setActualizadoEn(LocalDateTime.now());
        usuarioRepository.save(usuario);
    }

    @Transactional
    public void cambiarPasswordPropia(String username, String passwordActual, String passwordNueva) {
        Usuario usuario = usuarioRepository.findByUsername(username)
                .orElseThrow(() -> new RecursoNoEncontradoException(NO_ENCONTRADA));
        if (!passwordEncoder.matches(passwordActual, usuario.getPasswordHash())) {
            throw new IllegalArgumentException(PASSWORD_INCORRECTA);
        }
        usuario.setPasswordHash(passwordEncoder.encode(passwordNueva));
        usuario.setDebeCambiarPassword(false);
        usuario.setActualizadoEn(LocalDateTime.now());
        usuarioRepository.save(usuario);
    }

    @Transactional
    public void bloquear(Long id, String usernameAdmin) {
        Usuario usuario = obtenerEntidad(id);
        if (usuario.getUsername().equals(usernameAdmin)) {
            throw new IllegalArgumentException(NO_PUEDE_BLOQUEARSE);
        }
        usuario.setEstado(EstadoUsuario.BLOQUEADO);
        usuario.setActualizadoEn(LocalDateTime.now());
        usuarioRepository.save(usuario);

        sesionService.revocarTodas(id);
        presenciaService.limpiar(id);
        List<String> salasCanales = canalMiembroRepository.findByUsuarioId(id).stream()
                .map(m -> "canal-" + m.getCanal().getId())
                .toList();

        despuesDelCommit(() -> {
            turnoService.liberarTodosDeUsuario(id);
            llamadaService.finalizarDeUsuario(id);
            String salaPersonal = "usuario-" + id;
            liveKitClient.enviarDatos(salaPersonal, Map.of("tipo", TipoAviso.CUENTA_BLOQUEADA.name()));
            taskScheduler.schedule(() -> {
                liveKitClient.removerParticipante(salaPersonal, id);
                salasCanales.forEach(sala -> liveKitClient.removerParticipante(sala, id));
            }, Instant.now().plus(ESPERA_EXPULSION));
        });
    }

    private static void despuesDelCommit(Runnable accion) {
        if (TransactionSynchronizationManager.isSynchronizationActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    accion.run();
                }
            });
        } else {
            accion.run();
        }
    }

    @Transactional
    public void desbloquear(Long id) {
        Usuario usuario = obtenerEntidad(id);
        usuario.setEstado(EstadoUsuario.ACTIVO);
        usuario.setIntentosFallidos(0);
        usuario.setBloqueadoHasta(null);
        usuario.setActualizadoEn(LocalDateTime.now());
        usuarioRepository.save(usuario);
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public boolean registrarFalloPassword(Long id) {
        Usuario usuario = usuarioRepository.findById(id).orElseThrow();
        int nuevosIntentos = usuario.getIntentosFallidos() + 1;
        usuario.setIntentosFallidos(nuevosIntentos);
        if (nuevosIntentos >= MAX_INTENTOS) {
            usuario.setBloqueadoHasta(LocalDateTime.now().plusMinutes(MINUTOS_BLOQUEO));
            usuarioRepository.save(usuario);
            return true;
        }
        usuarioRepository.save(usuario);
        return false;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void reiniciarIntentosFallidos(Long id) {
        Usuario usuario = usuarioRepository.findById(id).orElseThrow();
        usuario.setIntentosFallidos(0);
        usuario.setBloqueadoHasta(null);
        usuarioRepository.save(usuario);
    }

    private static Specification<Usuario> construirEspecificacion(
            String texto, Long areaId, Rol rol, EstadoUsuario estado) {
        return Specification
                .where(texto != null && !texto.isBlank() ? buscarTexto(texto.strip()) : null)
                .and(areaId != null ? tieneArea(areaId) : null)
                .and(rol != null ? tieneRol(rol) : null)
                .and(estado != null ? tieneEstado(estado) : null);
    }

    private static Specification<Usuario> buscarTexto(String texto) {
        return (root, query, cb) -> {
            String patron = "%" + texto.toLowerCase() + "%";
            return cb.or(
                    cb.like(cb.lower(root.get("nombres")), patron),
                    cb.like(cb.lower(root.get("apellidos")), patron),
                    cb.like(cb.lower(root.get("username")), patron)
            );
        };
    }

    private static Specification<Usuario> tieneArea(Long areaId) {
        return (root, query, cb) -> cb.equal(root.get("area").get("id"), areaId);
    }

    private static Specification<Usuario> tieneRol(Rol rol) {
        return (root, query, cb) -> cb.equal(root.get("rol"), rol);
    }

    private static Specification<Usuario> tieneEstado(EstadoUsuario estado) {
        return (root, query, cb) -> cb.equal(root.get("estado"), estado);
    }

    @Transactional(readOnly = true)
    public List<UsuarioBusquedaResponse> buscarParaApp(String texto, Long excludeId) {
        String t = texto == null ? "" : texto.strip().toLowerCase();
        if (!t.isEmpty() && t.length() < 3) {
            throw new IllegalArgumentException("Escribe al menos 3 caracteres para buscar");
        }
        return usuarioRepository.findAll(Sort.by("apellidos", "nombres")).stream()
                .filter(u -> u.getEstado() == EstadoUsuario.ACTIVO && !u.getId().equals(excludeId))
                .filter(u -> t.isEmpty()
                          || u.getNombres().toLowerCase().contains(t)
                          || u.getApellidos().toLowerCase().contains(t)
                          || u.getArea().getNombre().toLowerCase().contains(t))
                .map(u -> new UsuarioBusquedaResponse(
                        u.getId(),
                        u.getNombres() + " " + u.getApellidos(),
                        u.getArea().getNombre(),
                        presenciaService.obtenerEstado(u.getId())
                ))
                .toList();
    }
}
