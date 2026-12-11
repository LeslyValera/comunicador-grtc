package pe.gob.grtc.comunicador.alertas.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.common.exception.RecursoNoEncontradoException;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;
import pe.gob.grtc.comunicador.voz.client.LiveKitClient;
import pe.gob.grtc.comunicador.voz.dto.TipoAviso;

import java.util.Map;

@Service
public class AlertaService {

    private final UsuarioRepository usuarioRepository;
    private final LiveKitClient liveKitClient;

    public AlertaService(UsuarioRepository usuarioRepository, LiveKitClient liveKitClient) {
        this.usuarioRepository = usuarioRepository;
        this.liveKitClient = liveKitClient;
    }

    @Transactional(readOnly = true)
    public void enviar(Long remitenteId, Long destinatarioId) {
        if (remitenteId.equals(destinatarioId)) {
            throw new IllegalArgumentException("No puedes enviarte una alerta a ti mismo");
        }
        Usuario remitente = usuarioRepository.findById(remitenteId).orElseThrow();
        Usuario destinatario = usuarioRepository.findById(destinatarioId)
                .filter(u -> u.getEstado() == EstadoUsuario.ACTIVO)
                .orElseThrow(() -> new RecursoNoEncontradoException("El destinatario no existe o no está activo"));

        String sala = "usuario-" + destinatario.getId();
        liveKitClient.enviarDatos(sala, Map.of(
                "tipo", TipoAviso.ALERTA.name(),
                "remitenteId", remitente.getId(),
                "remitente", remitente.getNombres() + " " + remitente.getApellidos(),
                "area", remitente.getArea().getNombre()
        ));
    }
}
