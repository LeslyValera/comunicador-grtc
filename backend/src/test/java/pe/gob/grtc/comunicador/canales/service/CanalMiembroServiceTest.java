package pe.gob.grtc.comunicador.canales.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import pe.gob.grtc.comunicador.areas.entity.Area;
import pe.gob.grtc.comunicador.canales.dto.AsignarMiembrosRequest;
import pe.gob.grtc.comunicador.canales.dto.MiembroResponse;
import pe.gob.grtc.comunicador.canales.entity.Canal;
import pe.gob.grtc.comunicador.canales.entity.CanalMiembro;
import pe.gob.grtc.comunicador.canales.entity.CanalMiembroId;
import pe.gob.grtc.comunicador.canales.repository.CanalMiembroRepository;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.service.UsuarioService;
import pe.gob.grtc.comunicador.voz.client.LiveKitClient;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CanalMiembroServiceTest {

    @Mock
    private CanalMiembroRepository canalMiembroRepository;

    @Mock
    private CanalService canalService;

    @Mock
    private UsuarioService usuarioService;

    @Mock
    private LiveKitClient liveKitClient;

    @InjectMocks
    private CanalMiembroService canalMiembroService;

    @Test
    @DisplayName("RF-06: asigna varias personas a un canal a la vez")
    void asignarVariasPersonas() {
        Canal canal = canal(1L);
        when(canalService.obtenerEntidad(1L)).thenReturn(canal);
        when(usuarioService.obtenerEntidad(5L)).thenReturn(usuario(5L));
        when(usuarioService.obtenerEntidad(6L)).thenReturn(usuario(6L));
        when(canalMiembroRepository.existsById(any(CanalMiembroId.class))).thenReturn(false);

        canalMiembroService.asignar(1L, new AsignarMiembrosRequest(List.of(5L, 6L, 5L)));

        ArgumentCaptor<CanalMiembro> guardados = ArgumentCaptor.forClass(CanalMiembro.class);
        verify(canalMiembroRepository, times(2)).save(guardados.capture());
        assertThat(guardados.getAllValues())
                .extracting(CanalMiembro::getId)
                .containsExactly(new CanalMiembroId(1L, 5L), new CanalMiembroId(1L, 6L));
    }

    @Test
    @DisplayName("RF-30: impide asignar una persona que ya está en el canal (409)")
    void omitirYaAsignado() {
        when(canalService.obtenerEntidad(1L)).thenReturn(canal(1L));
        when(usuarioService.obtenerEntidad(5L)).thenReturn(usuario(5L));
        when(usuarioService.obtenerEntidad(6L)).thenReturn(usuario(6L));
        when(canalMiembroRepository.existsById(new CanalMiembroId(1L, 5L))).thenReturn(true);

        assertThatThrownBy(() -> canalMiembroService.asignar(1L, new AsignarMiembrosRequest(List.of(5L, 6L))))
                .isInstanceOf(pe.gob.grtc.comunicador.common.exception.RecursoDuplicadoException.class)
                .hasMessage("La persona ya está asignada a este canal");
        verify(canalMiembroRepository, never()).save(any());
    }

    @Test
    @DisplayName("RN-03: una persona que ya está en otro canal también puede asignarse a este")
    void personaEnVariosCanales() {
        when(canalService.obtenerEntidad(2L)).thenReturn(canal(2L));
        when(usuarioService.obtenerEntidad(5L)).thenReturn(usuario(5L));
        when(canalMiembroRepository.existsById(new CanalMiembroId(2L, 5L))).thenReturn(false);

        canalMiembroService.asignar(2L, new AsignarMiembrosRequest(List.of(5L)));

        verify(canalMiembroRepository).save(any(CanalMiembro.class));
    }

    @Test
    @DisplayName("RF-06: asignar en un canal que no existe responde 404")
    void asignarCanalInexistente() {
        when(canalService.obtenerEntidad(99L)).thenThrow(new RecursoNoEncontradoException("El canal no existe"));

        assertThatThrownBy(() -> canalMiembroService.asignar(99L, new AsignarMiembrosRequest(List.of(5L))))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessage("El canal no existe");
        verify(canalMiembroRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-06: si una de las personas no existe responde 404 y no asigna a ninguna")
    void asignarUsuarioInexistente() {
        when(canalService.obtenerEntidad(1L)).thenReturn(canal(1L));
        when(usuarioService.obtenerEntidad(5L)).thenReturn(usuario(5L));
        when(usuarioService.obtenerEntidad(99L)).thenThrow(new RecursoNoEncontradoException("La cuenta no existe"));

        assertThatThrownBy(() -> canalMiembroService.asignar(1L, new AsignarMiembrosRequest(List.of(5L, 99L))))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessage("La cuenta no existe");
        verify(canalMiembroRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-06: retira a una persona de un canal")
    void retirarPersona() {
        when(canalService.obtenerEntidad(1L)).thenReturn(canal(1L));
        when(usuarioService.obtenerEntidad(5L)).thenReturn(usuario(5L));
        when(canalMiembroRepository.existsById(new CanalMiembroId(1L, 5L))).thenReturn(true);

        canalMiembroService.retirar(1L, 5L);

        verify(canalMiembroRepository).deleteById(new CanalMiembroId(1L, 5L));
    }

    @Test
    @DisplayName("RF-06: retirar a una persona que no está en el canal responde 404")
    void retirarNoAsignado() {
        when(canalService.obtenerEntidad(1L)).thenReturn(canal(1L));
        when(usuarioService.obtenerEntidad(5L)).thenReturn(usuario(5L));
        when(canalMiembroRepository.existsById(new CanalMiembroId(1L, 5L))).thenReturn(false);

        assertThatThrownBy(() -> canalMiembroService.retirar(1L, 5L))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessage("La persona no está asignada a este canal");
        verify(canalMiembroRepository, never()).deleteById(any());
    }

    @Test
    @DisplayName("RF-06: retirar de un canal o de una cuenta que no existe responde 404")
    void retirarCanalOUsuarioInexistente() {
        when(canalService.obtenerEntidad(99L)).thenThrow(new RecursoNoEncontradoException("El canal no existe"));
        when(canalService.obtenerEntidad(1L)).thenReturn(canal(1L));
        when(usuarioService.obtenerEntidad(99L)).thenThrow(new RecursoNoEncontradoException("La cuenta no existe"));

        assertThatThrownBy(() -> canalMiembroService.retirar(99L, 5L))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessage("El canal no existe");
        assertThatThrownBy(() -> canalMiembroService.retirar(1L, 99L))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessage("La cuenta no existe");
        verify(canalMiembroRepository, never()).deleteById(any());
    }

    @Test
    @DisplayName("RF-06: lista los miembros del canal con nombres, apellidos y área")
    void listarMiembros() {
        when(canalService.obtenerEntidad(1L)).thenReturn(canal(1L));
        when(canalMiembroRepository.listarPorCanal(1L))
                .thenReturn(List.of(new CanalMiembro(canal(1L), usuario(5L)), new CanalMiembro(canal(1L), usuario(6L))));

        List<MiembroResponse> miembros = canalMiembroService.listar(1L);

        assertThat(miembros).extracting(MiembroResponse::usuarioId).containsExactly(5L, 6L);
        assertThat(miembros.get(0).nombres()).isEqualTo("Nombres 5");
        assertThat(miembros.get(0).apellidos()).isEqualTo("Apellidos 5");
        assertThat(miembros.get(0).area().nombre()).isEqualTo("Informática");
    }

    @Test
    @DisplayName("RF-06: listar los miembros de un canal que no existe responde 404")
    void listarCanalInexistente() {
        when(canalService.obtenerEntidad(99L)).thenThrow(new RecursoNoEncontradoException("El canal no existe"));

        assertThatThrownBy(() -> canalMiembroService.listar(99L))
                .isInstanceOf(RecursoNoEncontradoException.class);
        verify(canalMiembroRepository, never()).listarPorCanal(any());
    }

    private Canal canal(Long id) {
        Canal canal = new Canal();
        canal.setId(id);
        canal.setNombre("Canal " + id);
        return canal;
    }

    private Usuario usuario(Long id) {
        Area area = new Area();
        area.setId(1L);
        area.setNombre("Informática");

        Usuario usuario = new Usuario();
        usuario.setId(id);
        usuario.setNombres("Nombres " + id);
        usuario.setApellidos("Apellidos " + id);
        usuario.setArea(area);
        return usuario;
    }
}
