package pe.gob.grtc.comunicador.canales.service;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.canales.dto.CanalRequest;
import pe.gob.grtc.comunicador.canales.dto.CanalResponse;
import pe.gob.grtc.comunicador.canales.entity.Canal;
import pe.gob.grtc.comunicador.canales.mapper.CanalMapper;
import pe.gob.grtc.comunicador.canales.repository.CanalMiembroRepository;
import pe.gob.grtc.comunicador.canales.repository.CanalRepository;
import pe.gob.grtc.comunicador.common.exception.RecursoDuplicadoException;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;
import pe.gob.grtc.comunicador.voz.client.LiveKitClient;
import pe.gob.grtc.comunicador.voz.dto.TipoAviso;
import pe.gob.grtc.comunicador.voz.service.TurnoService;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class CanalService {

    static final String NOMBRE_DUPLICADO = "Ya existe un canal con ese nombre";
    static final String NO_ENCONTRADO = "El canal no existe";

    private final CanalRepository canalRepository;
    private final CanalMiembroRepository canalMiembroRepository;
    private final LiveKitClient liveKitClient;
    private final TurnoService turnoService;

    public CanalService(CanalRepository canalRepository, CanalMiembroRepository canalMiembroRepository,
                        LiveKitClient liveKitClient, TurnoService turnoService) {
        this.canalRepository = canalRepository;
        this.canalMiembroRepository = canalMiembroRepository;
        this.liveKitClient = liveKitClient;
        this.turnoService = turnoService;
    }

    @Transactional(readOnly = true)
    public List<CanalResponse> listar(Boolean activo) {
        if (activo != null) {
            return canalRepository.findAllByActivoOrderByNombre(activo).stream()
                    .map(CanalMapper::aResponse)
                    .toList();
        }
        return canalRepository.findAll(Sort.by("nombre")).stream()
                .map(CanalMapper::aResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Canal obtenerEntidad(Long id) {
        return canalRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException(NO_ENCONTRADO));
    }

    @Transactional
    public CanalResponse crear(CanalRequest request) {
        String nombre = request.nombre().strip();
        if (canalRepository.existsByNombre(nombre)) {
            throw new RecursoDuplicadoException(NOMBRE_DUPLICADO);
        }

        Canal canal = new Canal();
        canal.setNombre(nombre);
        canal.setDescripcion(limpiarDescripcion(request.descripcion()));
        return CanalMapper.aResponse(canalRepository.save(canal));
    }

    @Transactional
    public CanalResponse editar(Long id, CanalRequest request) {
        Canal canal = obtenerEntidad(id);
        String nombre = request.nombre().strip();
        if (canalRepository.existsByNombreAndIdNot(nombre, id)) {
            throw new RecursoDuplicadoException(NOMBRE_DUPLICADO);
        }

        canal.setNombre(nombre);
        canal.setDescripcion(limpiarDescripcion(request.descripcion()));
        canal.setActualizadoEn(LocalDateTime.now());
        return CanalMapper.aResponse(canalRepository.save(canal));
    }

    @Transactional
    public CanalResponse desactivar(Long id) {
        Canal canal = obtenerEntidad(id);
        canal.setActivo(false);
        canal.setActualizadoEn(LocalDateTime.now());
        CanalResponse resultado = CanalMapper.aResponse(canalRepository.save(canal));

        String sala = "canal-" + id;
        turnoService.liberarSala(sala);
        List<Long> miembroIds = canalMiembroRepository.findUsuarioIdsByCanalId(id);
        miembroIds.forEach(uid -> liveKitClient.removerParticipante(sala, uid));
        miembroIds.forEach(uid ->
                liveKitClient.enviarDatos("usuario-" + uid,
                        Map.of("tipo", TipoAviso.CANALES_ACTUALIZADOS.name())));
        return resultado;
    }

    @Transactional
    public CanalResponse activar(Long id) {
        Canal canal = obtenerEntidad(id);
        canal.setActivo(true);
        canal.setActualizadoEn(LocalDateTime.now());
        return CanalMapper.aResponse(canalRepository.save(canal));
    }

    private String limpiarDescripcion(String descripcion) {
        if (descripcion == null || descripcion.isBlank()) {
            return null;
        }
        return descripcion.strip();
    }
}
