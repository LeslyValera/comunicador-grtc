package pe.gob.grtc.comunicador.resumen.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.canales.repository.CanalRepository;
import pe.gob.grtc.comunicador.presencia.service.PresenciaService;
import pe.gob.grtc.comunicador.resumen.dto.ResumenResponse;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;

@Service
public class ResumenService {

    private final UsuarioRepository usuarioRepository;
    private final CanalRepository canalRepository;
    private final PresenciaService presenciaService;

    public ResumenService(UsuarioRepository usuarioRepository,
                          CanalRepository canalRepository,
                          PresenciaService presenciaService) {
        this.usuarioRepository = usuarioRepository;
        this.canalRepository = canalRepository;
        this.presenciaService = presenciaService;
    }

    @Transactional(readOnly = true)
    public ResumenResponse obtener() {
        long totalCuentas = usuarioRepository.count();
        long cuentasActivas = usuarioRepository.countByEstado(EstadoUsuario.ACTIVO);
        long cuentasBloqueadas = usuarioRepository.countByEstado(EstadoUsuario.BLOQUEADO);
        long usuariosConectados = presenciaService.contarConectados();
        long canalesActivos = canalRepository.countByActivo(true);

        return new ResumenResponse(totalCuentas, cuentasActivas, cuentasBloqueadas,
                usuariosConectados, canalesActivos);
    }
}
