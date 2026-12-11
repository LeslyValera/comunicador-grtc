package pe.gob.grtc.comunicador.areas.service;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import pe.gob.grtc.comunicador.areas.dto.AreaRequest;
import pe.gob.grtc.comunicador.areas.dto.AreaResponse;
import pe.gob.grtc.comunicador.areas.entity.Area;
import pe.gob.grtc.comunicador.areas.repository.AreaRepository;
import pe.gob.grtc.comunicador.common.exception.RecursoDuplicadoException;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AreaServiceTest {

    @Mock
    private AreaRepository areaRepository;

    @InjectMocks
    private AreaService areaService;

    @Test
    @DisplayName("RF-02: registra un área con su nombre")
    void registrarArea() {
        when(areaRepository.existsByNombre("Logística")).thenReturn(false);
        when(areaRepository.save(any(Area.class))).thenAnswer(inv -> conId(inv.getArgument(0), 5L));

        AreaResponse respuesta = areaService.registrar(new AreaRequest("  Logística  "));

        ArgumentCaptor<Area> guardada = ArgumentCaptor.forClass(Area.class);
        verify(areaRepository).save(guardada.capture());
        assertThat(guardada.getValue().getNombre()).isEqualTo("Logística");
        assertThat(respuesta.id()).isEqualTo(5L);
        assertThat(respuesta.nombre()).isEqualTo("Logística");
    }

    @Test
    @DisplayName("RF-02: no permite registrar dos áreas con el mismo nombre (409)")
    void registrarNombreDuplicado() {
        when(areaRepository.existsByNombre("Logística")).thenReturn(true);

        assertThatThrownBy(() -> areaService.registrar(new AreaRequest("Logística")))
                .isInstanceOf(RecursoDuplicadoException.class)
                .hasMessage("Ya existe un área con ese nombre");
        verify(areaRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-02: edita el nombre de un área y registra la fecha de actualización")
    void editarArea() {
        Area existente = conId(area("Logística"), 5L);
        when(areaRepository.findById(5L)).thenReturn(Optional.of(existente));
        when(areaRepository.existsByNombreAndIdNot("Logística y Almacén", 5L)).thenReturn(false);
        when(areaRepository.save(existente)).thenReturn(existente);

        AreaResponse respuesta = areaService.editar(5L, new AreaRequest("Logística y Almacén"));

        assertThat(respuesta.nombre()).isEqualTo("Logística y Almacén");
        assertThat(existente.getActualizadoEn()).isNotNull();
    }

    @Test
    @DisplayName("RF-02: al editar, no permite usar el nombre de otra área (409)")
    void editarConNombreDeOtraArea() {
        when(areaRepository.findById(5L)).thenReturn(Optional.of(conId(area("Logística"), 5L)));
        when(areaRepository.existsByNombreAndIdNot("Informática", 5L)).thenReturn(true);

        assertThatThrownBy(() -> areaService.editar(5L, new AreaRequest("Informática")))
                .isInstanceOf(RecursoDuplicadoException.class)
                .hasMessage("Ya existe un área con ese nombre");
        verify(areaRepository, never()).save(any());
    }

    @Test
    @DisplayName("RF-02: editar un área que no existe responde 404")
    void editarAreaInexistente() {
        when(areaRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> areaService.editar(99L, new AreaRequest("Cualquiera")))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessage("El área no existe");
    }

    @Test
    @DisplayName("RF-02: lista las áreas ordenadas por nombre")
    void listarAreas() {
        when(areaRepository.findAll(Sort.by("nombre")))
                .thenReturn(List.of(conId(area("Informática"), 1L), conId(area("Logística"), 2L)));

        List<AreaResponse> lista = areaService.listar();

        assertThat(lista).extracting(AreaResponse::nombre).containsExactly("Informática", "Logística");
    }

    private Area area(String nombre) {
        Area area = new Area();
        area.setNombre(nombre);
        return area;
    }

    private Area conId(Area area, Long id) {
        area.setId(id);
        return area;
    }
}
