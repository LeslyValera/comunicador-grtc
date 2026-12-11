package pe.gob.grtc.comunicador.usuarios.service;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import pe.gob.grtc.comunicador.areas.entity.Area;
import pe.gob.grtc.comunicador.areas.service.AreaService;
import pe.gob.grtc.comunicador.canales.repository.CanalMiembroRepository;
import pe.gob.grtc.comunicador.common.exception.RecursoDuplicadoException;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;
import pe.gob.grtc.comunicador.presencia.service.PresenciaService;
import pe.gob.grtc.comunicador.presencia.service.SesionService;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioCrearRequest;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioEditarRequest;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioResponse;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;
import pe.gob.grtc.comunicador.voz.client.LiveKitClient;
import pe.gob.grtc.comunicador.voz.service.TurnoService;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UsuarioServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private AreaService areaService;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private SesionService sesionService;

    @Mock
    private PresenciaService presenciaService;

    @Mock
    private LiveKitClient liveKitClient;

    @Mock
    private TurnoService turnoService;

    @Mock
    private CanalMiembroRepository canalMiembroRepository;

    @InjectMocks
    private UsuarioService usuarioService;

    @Test
    @DisplayName("RF-03: registra una cuenta y guarda la contraseña cifrada con BCrypt, nunca en texto plano")
    void registrarConContrasenaCifrada() {
        Area area = area(1L, "Informática");
        when(usuarioRepository.existsByUsername("jperez")).thenReturn(false);
        when(areaService.obtenerEntidad(1L)).thenReturn(area);
        when(passwordEncoder.encode("ClaveInicial1")).thenReturn("hash-bcrypt");
        when(usuarioRepository.save(any(Usuario.class))).thenAnswer(inv -> inv.getArgument(0));

        UsuarioResponse respuesta = usuarioService.registrar(
                new UsuarioCrearRequest("Juan", "Pérez", 1L, " jperez ", "ClaveInicial1", Rol.USUARIO));

        ArgumentCaptor<Usuario> guardado = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(guardado.capture());
        Usuario usuario = guardado.getValue();
        assertThat(usuario.getPasswordHash()).isEqualTo("hash-bcrypt").isNotEqualTo("ClaveInicial1");
        assertThat(usuario.getUsername()).isEqualTo("jperez");
        assertThat(usuario.getArea()).isSameAs(area);
        assertThat(usuario.getEstado()).isEqualTo(EstadoUsuario.ACTIVO);
        assertThat(usuario.getDebeCambiarPassword()).isTrue();
        assertThat(respuesta.rol()).isEqualTo(Rol.USUARIO);
        assertThat(respuesta.area().nombre()).isEqualTo("Informática");
    }

    @Test
    @DisplayName("RF-03: no permite registrar un nombre de usuario que ya existe (409)")
    void registrarUsernameDuplicado() {
        when(usuarioRepository.existsByUsername("admin")).thenReturn(true);

        assertThatThrownBy(() -> usuarioService.registrar(
                new UsuarioCrearRequest("Otro", "Admin", 1L, "admin", "Clave123", Rol.USUARIO)))
                .isInstanceOf(RecursoDuplicadoException.class)
                .hasMessage("El nombre de usuario ya existe");
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-03: no permite registrar una cuenta en un área que no existe (404)")
    void registrarAreaInexistente() {
        when(usuarioRepository.existsByUsername("jperez")).thenReturn(false);
        when(areaService.obtenerEntidad(99L)).thenThrow(new RecursoNoEncontradoException("El área no existe"));

        assertThatThrownBy(() -> usuarioService.registrar(
                new UsuarioCrearRequest("Juan", "Pérez", 99L, "jperez", "Clave123", Rol.USUARIO)))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessage("El área no existe");
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-04: lista las cuentas con nombres, apellidos, área, rol y estado")
    void listarCuentas() {
        when(usuarioRepository.findAll(Sort.by("apellidos", "nombres")))
                .thenReturn(List.of(usuario(1L, "admin", Rol.ADMINISTRADOR), usuario(2L, "jperez", Rol.USUARIO)));

        List<UsuarioResponse> lista = usuarioService.listar();

        assertThat(lista).hasSize(2);
        UsuarioResponse primero = lista.get(0);
        assertThat(primero.nombres()).isEqualTo("Nombres de admin");
        assertThat(primero.apellidos()).isEqualTo("Apellidos de admin");
        assertThat(primero.area().nombre()).isEqualTo("Informática");
        assertThat(primero.rol()).isEqualTo(Rol.ADMINISTRADOR);
        assertThat(primero.estado()).isEqualTo(EstadoUsuario.ACTIVO);
    }

    @Test
    @DisplayName("RF-04: edita nombres, apellidos, área y rol, sin cambiar usuario, contraseña ni estado")
    void editarCuenta() {
        Usuario existente = usuario(2L, "jperez", Rol.USUARIO);
        Area nuevaArea = area(3L, "Logística");
        when(usuarioRepository.findById(2L)).thenReturn(Optional.of(existente));
        when(areaService.obtenerEntidad(3L)).thenReturn(nuevaArea);
        when(usuarioRepository.save(existente)).thenReturn(existente);

        UsuarioResponse respuesta = usuarioService.editar(2L,
                new UsuarioEditarRequest("Juan Carlos", "Pérez Ruiz", 3L, Rol.ADMINISTRADOR));

        assertThat(respuesta.nombres()).isEqualTo("Juan Carlos");
        assertThat(respuesta.apellidos()).isEqualTo("Pérez Ruiz");
        assertThat(respuesta.area().nombre()).isEqualTo("Logística");
        assertThat(respuesta.rol()).isEqualTo(Rol.ADMINISTRADOR);
        assertThat(existente.getUsername()).isEqualTo("jperez");
        assertThat(existente.getPasswordHash()).isEqualTo("hash");
        assertThat(existente.getEstado()).isEqualTo(EstadoUsuario.ACTIVO);
        assertThat(existente.getActualizadoEn()).isNotNull();
    }

    @Test
    @DisplayName("RF-04: editar una cuenta que no existe responde 404")
    void editarCuentaInexistente() {
        when(usuarioRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> usuarioService.editar(99L,
                new UsuarioEditarRequest("Juan", "Pérez", 1L, Rol.USUARIO)))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessage("La cuenta no existe");
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-04: consulta una cuenta por su id; si no existe responde 404")
    void obtenerCuenta() {
        when(usuarioRepository.findById(2L)).thenReturn(Optional.of(usuario(2L, "jperez", Rol.USUARIO)));
        when(usuarioRepository.findById(99L)).thenReturn(Optional.empty());

        assertThat(usuarioService.obtener(2L).username()).isEqualTo("jperez");
        assertThatThrownBy(() -> usuarioService.obtener(99L))
                .isInstanceOf(RecursoNoEncontradoException.class);
    }

    @Test
    @DisplayName("RF-03: la contraseña inicial debe tener al menos 8 caracteres")
    void contrasenaInicialMinimoOchoCaracteres() {
        try (ValidatorFactory fabrica = Validation.buildDefaultValidatorFactory()) {
            Validator validador = fabrica.getValidator();

            var corta = new UsuarioCrearRequest("Juan", "Pérez", 1L, "jperez", "1234567", Rol.USUARIO);
            var valida = new UsuarioCrearRequest("Juan", "Pérez", 1L, "jperez", "12345678", Rol.USUARIO);

            assertThat(validador.validate(corta))
                    .extracting(ConstraintViolation::getMessage)
                    .containsExactly("La contraseña debe tener entre 8 y 72 caracteres");
            assertThat(validador.validate(valida)).isEmpty();
        }
    }

    private Area area(Long id, String nombre) {
        Area area = new Area();
        area.setId(id);
        area.setNombre(nombre);
        return area;
    }

    private Usuario usuario(Long id, String username, Rol rol) {
        Usuario usuario = new Usuario();
        usuario.setId(id);
        usuario.setNombres("Nombres de " + username);
        usuario.setApellidos("Apellidos de " + username);
        usuario.setArea(area(1L, "Informática"));
        usuario.setUsername(username);
        usuario.setPasswordHash("hash");
        usuario.setRol(rol);
        return usuario;
    }
}
