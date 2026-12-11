package pe.gob.grtc.comunicador.auth.jwt;

import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;
import pe.gob.grtc.comunicador.common.dto.ErrorResponse;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String PREFIJO = "Bearer ";
    static final String DEBE_CAMBIAR = "Debe cambiar su contraseña antes de continuar";

    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;
    private final ObjectMapper objectMapper;

    public JwtAuthenticationFilter(JwtService jwtService, UsuarioRepository usuarioRepository,
                                   ObjectMapper objectMapper) {
        this.jwtService = jwtService;
        this.usuarioRepository = usuarioRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest peticion, HttpServletResponse respuesta,
                                    FilterChain cadena) throws ServletException, IOException {
        String encabezado = peticion.getHeader(HttpHeaders.AUTHORIZATION);

        if (encabezado != null && encabezado.startsWith(PREFIJO)) {
            String token = encabezado.substring(PREFIJO.length());
            if (jwtService.esValido(token)) {
                Optional<Usuario> opt = usuarioRepository.findByUsername(jwtService.extraerUsername(token));

                if (opt.isPresent() && cuentaActiva(opt.get())) {
                    Usuario usuario = opt.get();
                    if (Boolean.TRUE.equals(usuario.getDebeCambiarPassword()) && !permitidaSinCambiar(peticion)) {
                        escribirError(respuesta, DEBE_CAMBIAR);
                        return;
                    }
                    var autoridad = new SimpleGrantedAuthority("ROLE_" + usuario.getRol().name());
                    var autenticacion = new UsernamePasswordAuthenticationToken(
                            usuario.getUsername(), null, List.of(autoridad));
                    SecurityContextHolder.getContext().setAuthentication(autenticacion);
                }
            }
        }

        cadena.doFilter(peticion, respuesta);
    }

    private boolean cuentaActiva(Usuario usuario) {
        if (usuario.getEstado() == EstadoUsuario.BLOQUEADO) {
            return false;
        }
        return usuario.getBloqueadoHasta() == null ||
                !usuario.getBloqueadoHasta().isAfter(LocalDateTime.now());
    }

    private boolean permitidaSinCambiar(HttpServletRequest peticion) {
        String ruta = peticion.getRequestURI();
        String metodo = peticion.getMethod();
        return ("PUT".equals(metodo) && "/api/auth/password".equals(ruta))
                || ("POST".equals(metodo) && "/api/auth/logout".equals(ruta))
                || "OPTIONS".equals(metodo);
    }

    private void escribirError(HttpServletResponse respuesta, String mensaje) throws IOException {
        respuesta.setStatus(HttpServletResponse.SC_FORBIDDEN);
        respuesta.setContentType(MediaType.APPLICATION_JSON_VALUE);
        respuesta.setCharacterEncoding(StandardCharsets.UTF_8.name());
        objectMapper.writeValue(respuesta.getOutputStream(), new ErrorResponse(mensaje));
    }
}
