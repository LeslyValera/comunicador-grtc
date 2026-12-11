package pe.gob.grtc.comunicador.areas.service;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.areas.dto.AreaRequest;
import pe.gob.grtc.comunicador.areas.dto.AreaResponse;
import pe.gob.grtc.comunicador.areas.entity.Area;
import pe.gob.grtc.comunicador.areas.mapper.AreaMapper;
import pe.gob.grtc.comunicador.areas.repository.AreaRepository;
import pe.gob.grtc.comunicador.common.exception.RecursoDuplicadoException;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AreaService {

    static final String NOMBRE_DUPLICADO = "Ya existe un área con ese nombre";
    static final String NO_ENCONTRADA = "El área no existe";

    private final AreaRepository areaRepository;

    public AreaService(AreaRepository areaRepository) {
        this.areaRepository = areaRepository;
    }

    @Transactional(readOnly = true)
    public List<AreaResponse> listar() {
        return areaRepository.findAll(Sort.by("nombre")).stream()
                .map(AreaMapper::aResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Area obtenerEntidad(Long id) {
        return areaRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(NO_ENCONTRADA));
    }

    @Transactional
    public AreaResponse registrar(AreaRequest request) {
        String nombre = request.nombre().strip();
        if (areaRepository.existsByNombre(nombre)) {
            throw new RecursoDuplicadoException(NOMBRE_DUPLICADO);
        }

        Area area = new Area();
        area.setNombre(nombre);
        return AreaMapper.aResponse(areaRepository.save(area));
    }

    @Transactional
    public AreaResponse editar(Long id, AreaRequest request) {
        Area area = obtenerEntidad(id);
        String nombre = request.nombre().strip();
        if (areaRepository.existsByNombreAndIdNot(nombre, id)) {
            throw new RecursoDuplicadoException(NOMBRE_DUPLICADO);
        }

        area.setNombre(nombre);
        area.setActualizadoEn(LocalDateTime.now());
        return AreaMapper.aResponse(areaRepository.save(area));
    }
}
