package pe.gob.grtc.comunicador.canales.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import pe.gob.grtc.comunicador.canales.dto.CanalRequest;
import pe.gob.grtc.comunicador.canales.dto.CanalResponse;
import pe.gob.grtc.comunicador.canales.entity.Canal;
import pe.gob.grtc.comunicador.canales.repository.CanalMiembroRepository;
import pe.gob.grtc.comunicador.canales.repository.CanalRepository;
import pe.gob.grtc.comunicador.common.exception.RecursoDuplicadoException;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;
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
class CanalServiceTest {

    @Mock
    private CanalRepository canalRepository;

    @Mock
    private CanalMiembroRepository canalMiembroRepository;

    @Mock
    private LiveKitClient liveKitClient;

    @Mock
    private TurnoService turnoService;

    @InjectMocks
    private CanalService canalService;

    @Test
    @DisplayName("RF-05: crea un canal con nombre y descripción")
    void crearCanal() {
        when(canalRepository.existsByNombre("Fiscalización")).thenReturn(false);
        when(canalRepository.save(any(Canal.class))).thenAnswer(inv -> conId(inv.getArgument(0), 7L));

        CanalResponse respuesta = canalService.crear(new CanalRequest(" Fiscalización ", " Operativos en carretera "));

        ArgumentCaptor<Canal> guardado = ArgumentCaptor.forClass(Canal.class);
        verify(canalRepository).save(guardado.capture());
        assertThat(guardado.getValue().getNombre()).isEqualTo("Fiscalización");
        assertThat(guardado.getValue().getDescripcion()).isEqualTo("Operativos en carretera");
        assertThat(respuesta.id()).isEqualTo(7L);
    }

    @Test
    @DisplayName("RF-05: una descripción vacía se guarda como NULL")
    void crearCanalSinDescripcion() {
        when(canalRepository.existsByNombre("General")).thenReturn(false);
        when(canalRepository.save(any(Canal.class))).thenAnswer(inv -> conId(inv.getArgument(0), 8L));

        CanalResponse respuesta = canalService.crear(new CanalRequest("General", "   "));

        assertThat(respuesta.descripcion()).isNull();
    }

    @Test
    @DisplayName("RF-05: no permite crear dos canales con el mismo nombre (409)")
    void crearNombreDuplicado() {
        when(canalRepository.existsByNombre("Fiscalización")).thenReturn(true);

        assertThatThrownBy(() -> canalService.crear(new CanalRequest("Fiscalización", null)))
                .isInstanceOf(RecursoDuplicadoException.class)
                .hasMessage("Ya existe un canal con ese nombre");
        verify(canalRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-05: edita el nombre y la descripción de un canal")
    void editarCanal() {
        Canal existente = conId(canal("Fiscalización", "Antigua"), 7L);
        when(canalRepository.findById(7L)).thenReturn(Optional.of(existente));
        when(canalRepository.existsByNombreAndIdNot("Fiscalización Norte", 7L)).thenReturn(false);
        when(canalRepository.save(existente)).thenReturn(existente);

        CanalResponse respuesta = canalService.editar(7L, new CanalRequest("Fiscalización Norte", "Zona norte"));

        assertThat(respuesta.nombre()).isEqualTo("Fiscalización Norte");
        assertThat(respuesta.descripcion()).isEqualTo("Zona norte");
        assertThat(existente.getActualizadoEn()).isNotNull();
    }

    @Test
    @DisplayName("RF-05: al editar, no permite usar el nombre de otro canal (409)")
    void editarConNombreDeOtroCanal() {
        when(canalRepository.findById(7L)).thenReturn(Optional.of(conId(canal("Fiscalización", null), 7L)));
        when(canalRepository.existsByNombreAndIdNot("General", 7L)).thenReturn(true);

        assertThatThrownBy(() -> canalService.editar(7L, new CanalRequest("General", null)))
                .isInstanceOf(RecursoDuplicadoException.class)
                .hasMessage("Ya existe un canal con ese nombre");
        verify(canalRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-05: editar un canal que no existe responde 404")
    void editarCanalInexistente() {
        when(canalRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> canalService.editar(99L, new CanalRequest("Cualquiera", null)))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessage("El canal no existe");
    }

    @Test
    @DisplayName("RF-05: lista los canales ordenados por nombre")
    void listarCanales() {
        when(canalRepository.findAll(Sort.by("nombre")))
                .thenReturn(List.of(conId(canal("Fiscalización", null), 1L), conId(canal("General", "Todos"), 2L)));

        assertThat(canalService.listar(null)).extracting(CanalResponse::nombre).containsExactly("Fiscalización", "General");
    }

    private Canal canal(String nombre, String descripcion) {
        Canal canal = new Canal();
        canal.setNombre(nombre);
        canal.setDescripcion(descripcion);
        return canal;
    }

    private Canal conId(Canal canal, Long id) {
        canal.setId(id);
        return canal;
    }
}
