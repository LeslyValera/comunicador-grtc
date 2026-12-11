package pe.gob.grtc.comunicador.canales.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.canales.dto.AsignarMiembrosRequest;
import pe.gob.grtc.comunicador.canales.dto.MiembroResponse;
import pe.gob.grtc.comunicador.canales.entity.Canal;
import pe.gob.grtc.comunicador.canales.entity.CanalMiembro;
import pe.gob.grtc.comunicador.canales.entity.CanalMiembroId;
import pe.gob.grtc.comunicador.canales.mapper.CanalMiembroMapper;
import pe.gob.grtc.comunicador.canales.repository.CanalMiembroRepository;
import pe.gob.grtc.comunicador.common.exception.RecursoDuplicadoException;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.service.UsuarioService;
import pe.gob.grtc.comunicador.voz.client.LiveKitClient;
import pe.gob.grtc.comunicador.voz.dto.TipoAviso;

import java.util.List;
import java.util.Map;

@Service
public class CanalMiembroService {

    static final String NO_ASIGNADA = "La persona no está asignada a este canal";
    static final String YA_ASIGNADA = "La persona ya está asignada a este canal";
    static final String USUARIO_BLOQUEADO = "No se puede asignar una cuenta bloqueada a un canal";

    private final CanalMiembroRepository canalMiembroRepository;
    private final CanalService canalService;
    private final UsuarioService usuarioService;
    private final LiveKitClient liveKitClient;

    public CanalMiembroService(CanalMiembroRepository canalMiembroRepository,
                               CanalService canalService,
                               UsuarioService usuarioService,
                               LiveKitClient liveKitClient) {
        this.canalMiembroRepository = canalMiembroRepository;
        this.canalService = canalService;
        this.usuarioService = usuarioService;
        this.liveKitClient = liveKitClient;
    }

    @Transactional(readOnly = true)
    public List<MiembroResponse> listar(Long canalId) {
        canalService.obtenerEntidad(canalId);
        return canalMiembroRepository.listarPorCanal(canalId).stream()
                .map(CanalMiembroMapper::aResponse)
                .toList();
    }

    @Transactional
    public void asignar(Long canalId, AsignarMiembrosRequest request) {
        Canal canal = canalService.obtenerEntidad(canalId);

        List<Usuario> usuarios = request.usuarioIds().stream()
                .distinct()
                .map(usuarioService::obtenerEntidad)
                .toList();

        for (Usuario usuario : usuarios) {
            if (usuario.getEstado() == EstadoUsuario.BLOQUEADO) {
                throw new IllegalArgumentException(USUARIO_BLOQUEADO);
            }
            CanalMiembroId id = new CanalMiembroId(canalId, usuario.getId());
            if (canalMiembroRepository.existsById(id)) {
                throw new RecursoDuplicadoException(YA_ASIGNADA);
            }
        }

        for (Usuario usuario : usuarios) {
            canalMiembroRepository.save(new CanalMiembro(canal, usuario));
        }

        for (Usuario usuario : usuarios) {
            liveKitClient.enviarDatos("usuario-" + usuario.getId(),
                    Map.of("tipo", TipoAviso.CANALES_ACTUALIZADOS.name()));
        }
    }

    @Transactional
    public void retirar(Long canalId, Long usuarioId) {
        canalService.obtenerEntidad(canalId);
        usuarioService.obtenerEntidad(usuarioId);

        CanalMiembroId id = new CanalMiembroId(canalId, usuarioId);
        if (!canalMiembroRepository.existsById(id)) {
            throw new RecursoNoEncontradoException(NO_ASIGNADA);
        }
        canalMiembroRepository.deleteById(id);

        String sala = "canal-" + canalId;
        liveKitClient.removerParticipante(sala, usuarioId);
        liveKitClient.enviarDatos("usuario-" + usuarioId,
                Map.of("tipo", TipoAviso.CANALES_ACTUALIZADOS.name()));
    }
}
