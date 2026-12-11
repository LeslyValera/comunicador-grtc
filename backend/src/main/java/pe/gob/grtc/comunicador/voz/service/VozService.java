package pe.gob.grtc.comunicador.voz.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.canales.entity.CanalMiembroId;
import pe.gob.grtc.comunicador.canales.repository.CanalMiembroRepository;
import pe.gob.grtc.comunicador.canales.repository.CanalRepository;
import pe.gob.grtc.comunicador.common.exception.AccesoDenegadoException;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;
import pe.gob.grtc.comunicador.llamadas.service.LlamadaService;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.voz.client.LiveKitClient;
import pe.gob.grtc.comunicador.voz.dto.TipoSala;
import pe.gob.grtc.comunicador.voz.dto.TokenVozResponse;

@Service
public class VozService {

    private final LiveKitClient liveKitClient;
    private final CanalRepository canalRepository;
    private final CanalMiembroRepository canalMiembroRepository;
    private final LlamadaService llamadaService;

    public VozService(LiveKitClient liveKitClient, CanalRepository canalRepository,
                      CanalMiembroRepository canalMiembroRepository, LlamadaService llamadaService) {
        this.liveKitClient = liveKitClient;
        this.canalRepository = canalRepository;
        this.canalMiembroRepository = canalMiembroRepository;
        this.llamadaService = llamadaService;
    }

    @Transactional(readOnly = true)
    public TokenVozResponse getToken(Usuario usuario, TipoSala tipo, Long id) {
        String sala = resolverSala(usuario, tipo, id);
        String nombreCompleto = usuario.getNombres() + " " + usuario.getApellidos();
        String token = liveKitClient.generarTokenSala(usuario.getId(), nombreCompleto, sala, false);
        return new TokenVozResponse(liveKitClient.getUrlPublica(), token, sala);
    }

    @Transactional(readOnly = true)
    public String validarAccesoCanal(Long usuarioId, Long canalId) {
        if (canalId == null) throw new IllegalArgumentException("El id del canal es obligatorio");
        var canal = canalRepository.findById(canalId)
                .orElseThrow(() -> new RecursoNoEncontradoException("El canal no existe"));
        if (!canal.getActivo()) throw new AccesoDenegadoException("El canal no está activo");
        if (!canalMiembroRepository.existsById(new CanalMiembroId(canalId, usuarioId))) {
            throw new AccesoDenegadoException("No estás asignado a este canal");
        }
        return "canal-" + canalId;
    }

    private String resolverSala(Usuario usuario, TipoSala tipo, Long id) {
        return switch (tipo) {
            case PERSONAL -> "usuario-" + usuario.getId();
            case CANAL -> validarAccesoCanal(usuario.getId(), id);
            case LLAMADA -> {
                if (id == null) throw new IllegalArgumentException("El id de la llamada es obligatorio");
                llamadaService.validarParticipante(id, usuario.getId());
                yield "llamada-" + id;
            }
        };
    }
}
