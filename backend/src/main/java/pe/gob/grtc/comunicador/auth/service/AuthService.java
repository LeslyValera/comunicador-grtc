package pe.gob.grtc.comunicador.auth.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.auth.dto.CambiarPasswordRequest;
import pe.gob.grtc.comunicador.auth.dto.LoginRequest;
import pe.gob.grtc.comunicador.auth.dto.LoginResponse;
import pe.gob.grtc.comunicador.auth.dto.Origen;
import pe.gob.grtc.comunicador.auth.dto.RefreshResponse;
import pe.gob.grtc.comunicador.auth.jwt.JwtService;
import pe.gob.grtc.comunicador.common.exception.AccesoDenegadoException;
import pe.gob.grtc.comunicador.common.exception.CredencialesInvalidasException;
import pe.gob.grtc.comunicador.ingresos.entity.MotivoIngreso;
import pe.gob.grtc.comunicador.llamadas.service.LlamadaService;
import pe.gob.grtc.comunicador.ingresos.entity.ResultadoIngreso;
import pe.gob.grtc.comunicador.ingresos.service.RegistroIngresoService;
import pe.gob.grtc.comunicador.presencia.entity.Sesion;
import pe.gob.grtc.comunicador.presencia.service.PresenciaService;
import pe.gob.grtc.comunicador.presencia.service.SesionService;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;
import pe.gob.grtc.comunicador.usuarios.service.UsuarioService;
import pe.gob.grtc.comunicador.voz.service.TurnoService;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    static final String CREDENCIALES_INCORRECTAS = "Usuario o contraseña incorrectos";
    static final String ACCESO_DENEGADO = "Acceso denegado";
    static final String CUENTA_BLOQUEADA_MSG = "La cuenta está bloqueada. Contacte al administrador.";
    static final String BLOQUEO_TEMPORAL_MSG =
            "Cuenta bloqueada temporalmente por intentos fallidos. Intente nuevamente en 15 minutos.";

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final UsuarioService usuarioService;
    private final RegistroIngresoService registroIngresoService;
    private final SesionService sesionService;
    private final PresenciaService presenciaService;
    private final TurnoService turnoService;
    private final LlamadaService llamadaService;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
                       JwtService jwtService, UsuarioService usuarioService,
                       RegistroIngresoService registroIngresoService,
                       SesionService sesionService, PresenciaService presenciaService,
                       TurnoService turnoService, LlamadaService llamadaService) {
        this.turnoService = turnoService;
        this.llamadaService = llamadaService;
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.usuarioService = usuarioService;
        this.registroIngresoService = registroIngresoService;
        this.sesionService = sesionService;
        this.presenciaService = presenciaService;
    }

    @Transactional
    public LoginResponse login(LoginRequest request) {
        String username = request.username();
        Optional<Usuario> opt = usuarioRepository.findByUsername(username);

        if (opt.isEmpty()) {
            auditar(null, username, request.origen(), request.dispositivo(),
                    ResultadoIngreso.FALLIDO, MotivoIngreso.CREDENCIALES_INVALIDAS);
            throw new CredencialesInvalidasException(CREDENCIALES_INCORRECTAS);
        }

        Usuario usuario = opt.get();
        Long uid = usuario.getId();

        if (usuario.getEstado() == EstadoUsuario.BLOQUEADO) {
            auditar(uid, username, request.origen(), request.dispositivo(),
                    ResultadoIngreso.FALLIDO, MotivoIngreso.CUENTA_BLOQUEADA);
            throw new CredencialesInvalidasException(CUENTA_BLOQUEADA_MSG);
        }

        if (usuario.getBloqueadoHasta() != null &&
                usuario.getBloqueadoHasta().isAfter(LocalDateTime.now())) {
            auditar(uid, username, request.origen(), request.dispositivo(),
                    ResultadoIngreso.FALLIDO, MotivoIngreso.BLOQUEO_TEMPORAL);
            throw new CredencialesInvalidasException(BLOQUEO_TEMPORAL_MSG);
        }

        if (!passwordEncoder.matches(request.password(), usuario.getPasswordHash())) {
            boolean ahoraBloqueado = usuarioService.registrarFalloPassword(uid);
            MotivoIngreso motivo = ahoraBloqueado
                    ? MotivoIngreso.BLOQUEO_TEMPORAL
                    : MotivoIngreso.CREDENCIALES_INVALIDAS;
            String mensaje = ahoraBloqueado ? BLOQUEO_TEMPORAL_MSG : CREDENCIALES_INCORRECTAS;
            auditar(uid, username, request.origen(), request.dispositivo(),
                    ResultadoIngreso.FALLIDO, motivo);
            throw new CredencialesInvalidasException(mensaje);
        }

        if (request.origen() == Origen.PANEL && usuario.getRol() != Rol.ADMINISTRADOR) {
            usuarioService.reiniciarIntentosFallidos(uid);
            auditar(uid, username, request.origen(), request.dispositivo(),
                    ResultadoIngreso.FALLIDO, MotivoIngreso.ACCESO_DENEGADO);
            throw new AccesoDenegadoException(ACCESO_DENEGADO);
        }

        usuarioService.reiniciarIntentosFallidos(uid);
        auditar(uid, username, request.origen(), request.dispositivo(),
                ResultadoIngreso.EXITOSO, null);

        String token = jwtService.generarToken(usuario.getUsername(), usuario.getRol());

        String refreshToken = null;
        if (request.origen() == Origen.APP) {
            refreshToken = sesionService.crear(usuario, Origen.APP, request.dispositivo());
        }

        return new LoginResponse(token, usuario.getRol(), usuario.getNombres(),
                usuario.getDebeCambiarPassword(), refreshToken);
    }

    @Transactional
    public RefreshResponse refresh(String refreshToken) {
        Sesion sesion = sesionService.buscarActiva(refreshToken)
                .orElseThrow(() -> new CredencialesInvalidasException("Sesión inválida o vencida"));
        Usuario usuario = sesion.getUsuario();
        String nuevoRefreshToken = sesionService.renovar(refreshToken);
        String nuevoJwt = jwtService.generarToken(usuario.getUsername(), usuario.getRol());
        return new RefreshResponse(nuevoJwt, nuevoRefreshToken);
    }

    @Transactional
    public void logout(String refreshToken) {
        sesionService.revocar(refreshToken).ifPresent(usuarioId -> {
            presenciaService.limpiar(usuarioId);
            turnoService.liberarTodosDeUsuario(usuarioId);
            llamadaService.finalizarDeUsuario(usuarioId);
        });
    }

    @Transactional
    public void cambiarPassword(String username, CambiarPasswordRequest request) {
        usuarioService.cambiarPasswordPropia(username, request.passwordActual(), request.passwordNueva());
    }

    private void auditar(Long usuarioId, String username, Origen origen, String dispositivo,
                         ResultadoIngreso resultado, MotivoIngreso motivo) {
        try {
            registroIngresoService.registrar(usuarioId, username, origen, dispositivo,
                    resultado, motivo);
        } catch (Exception e) {
            log.warn("No se pudo registrar el ingreso de '{}': {}", username, e.getMessage());
        }
    }
}
