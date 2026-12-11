package pe.gob.grtc.comunicador.auth.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;
import pe.gob.grtc.comunicador.auth.dto.LoginRequest;
import pe.gob.grtc.comunicador.auth.dto.LoginResponse;
import pe.gob.grtc.comunicador.auth.dto.Origen;
import pe.gob.grtc.comunicador.auth.jwt.JwtService;
import pe.gob.grtc.comunicador.common.exception.AccesoDenegadoException;
import pe.gob.grtc.comunicador.common.exception.CredencialesInvalidasException;
import pe.gob.grtc.comunicador.ingresos.service.RegistroIngresoService;
import pe.gob.grtc.comunicador.presencia.service.PresenciaService;
import pe.gob.grtc.comunicador.presencia.service.SesionService;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;
import pe.gob.grtc.comunicador.usuarios.service.UsuarioService;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private UsuarioService usuarioService;

    @Mock
    private RegistroIngresoService registroIngresoService;

    @Mock
    private SesionService sesionService;

    @Mock
    private PresenciaService presenciaService;

    @InjectMocks
    private AuthService authService;

    @Test
    @DisplayName("RF-23: un Administrador con datos correctos ingresa al panel y recibe su token")
    void loginCorrectoAdministradorDesdePanel() {
        Usuario admin = usuario("admin", Rol.ADMINISTRADOR);
        when(usuarioRepository.findByUsername("admin")).thenReturn(Optional.of(admin));
        when(passwordEncoder.matches("clave-correcta", "hash")).thenReturn(true);
        when(jwtService.generarToken("admin", Rol.ADMINISTRADOR)).thenReturn("token-generado");

        LoginResponse respuesta = authService.login(new LoginRequest("admin", "clave-correcta", Origen.PANEL, null));

        assertThat(respuesta.token()).isEqualTo("token-generado");
        assertThat(respuesta.rol()).isEqualTo(Rol.ADMINISTRADOR);
        assertThat(respuesta.nombres()).isEqualTo("Nombres de admin");
        assertThat(respuesta.debeCambiarPassword()).isTrue();
    }

    @Test
    @DisplayName("RF-23: un usuario inexistente recibe 401 \"Usuario o contraseña incorrectos\"")
    void usuarioInexistente() {
        when(usuarioRepository.findByUsername("noexiste")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> authService.login(new LoginRequest("noexiste", "cualquiera", Origen.PANEL, null)))
                .isInstanceOf(CredencialesInvalidasException.class)
                .hasMessage("Usuario o contraseña incorrectos");
        verify(jwtService, never()).generarToken(any(), any());
    }

    @Test
    @DisplayName("RF-23: una contraseña incorrecta recibe 401 con el mismo mensaje, sin indicar qué dato falló")
    void contrasenaIncorrecta() {
        when(usuarioRepository.findByUsername("admin")).thenReturn(Optional.of(usuario("admin", Rol.ADMINISTRADOR)));
        when(passwordEncoder.matches("clave-incorrecta", "hash")).thenReturn(false);
        when(usuarioService.registrarFalloPassword(any())).thenReturn(false);

        assertThatThrownBy(() -> authService.login(new LoginRequest("admin", "clave-incorrecta", Origen.PANEL, null)))
                .isInstanceOf(CredencialesInvalidasException.class)
                .hasMessage("Usuario o contraseña incorrectos");
        verify(jwtService, never()).generarToken(any(), any());
    }

    @Test
    @DisplayName("RF-23: una cuenta con rol Usuario recibe 403 \"Acceso denegado\" al ingresar al panel")
    void rolUsuarioDesdePanelDenegado() {
        when(usuarioRepository.findByUsername("operador")).thenReturn(Optional.of(usuario("operador", Rol.USUARIO)));
        when(passwordEncoder.matches("clave-correcta", "hash")).thenReturn(true);

        assertThatThrownBy(() -> authService.login(new LoginRequest("operador", "clave-correcta", Origen.PANEL, null)))
                .isInstanceOf(AccesoDenegadoException.class)
                .hasMessage("Acceso denegado");
        verify(jwtService, never()).generarToken(any(), any());
    }

    @Test
    @DisplayName("RF-23: una cuenta con rol Usuario ingresa desde la aplicación móvil")
    void rolUsuarioDesdeAppPermitido() {
        when(usuarioRepository.findByUsername("operador")).thenReturn(Optional.of(usuario("operador", Rol.USUARIO)));
        when(passwordEncoder.matches("clave-correcta", "hash")).thenReturn(true);
        when(jwtService.generarToken("operador", Rol.USUARIO)).thenReturn("token-app");

        LoginResponse respuesta = authService.login(new LoginRequest("operador", "clave-correcta", Origen.APP, null));

        assertThat(respuesta.token()).isEqualTo("token-app");
        assertThat(respuesta.rol()).isEqualTo(Rol.USUARIO);
    }

    private Usuario usuario(String username, Rol rol) {
        Usuario usuario = new Usuario();
        usuario.setUsername(username);
        usuario.setNombres("Nombres de " + username);
        usuario.setPasswordHash("hash");
        usuario.setRol(rol);
        return usuario;
    }
}
