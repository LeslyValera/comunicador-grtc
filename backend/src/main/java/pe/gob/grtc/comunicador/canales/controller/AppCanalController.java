package pe.gob.grtc.comunicador.canales.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.areas.mapper.AreaMapper;
import pe.gob.grtc.comunicador.canales.dto.CanalResponse;
import pe.gob.grtc.comunicador.canales.dto.MiembroConEstadoResponse;
import pe.gob.grtc.comunicador.canales.dto.TurnoActualResponse;
import pe.gob.grtc.comunicador.canales.mapper.CanalMapper;
import pe.gob.grtc.comunicador.canales.repository.CanalMiembroRepository;
import pe.gob.grtc.comunicador.presencia.service.PresenciaService;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;
import pe.gob.grtc.comunicador.voz.service.TurnoService;
import pe.gob.grtc.comunicador.voz.service.VozService;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/app/canales")
public class AppCanalController {

    private final CanalMiembroRepository canalMiembroRepository;
    private final PresenciaService presenciaService;
    private final TurnoService turnoService;
    private final VozService vozService;
    private final UsuarioRepository usuarioRepository;

    public AppCanalController(CanalMiembroRepository canalMiembroRepository,
                              PresenciaService presenciaService,
                              TurnoService turnoService,
                              VozService vozService,
                              UsuarioRepository usuarioRepository) {
        this.canalMiembroRepository = canalMiembroRepository;
        this.presenciaService = presenciaService;
        this.turnoService = turnoService;
        this.vozService = vozService;
        this.usuarioRepository = usuarioRepository;
    }

    @GetMapping
    public List<CanalResponse> misCanales(Principal principal) {
        Usuario usuario = usuarioActual(principal);
        return canalMiembroRepository.findActivosByUsuario(usuario.getId()).stream()
                .map(m -> CanalMapper.aResponse(m.getCanal()))
                .toList();
    }

    @GetMapping("/{id}/miembros")
    public List<MiembroConEstadoResponse> miembrosConEstado(@PathVariable Long id, Principal principal) {
        vozService.validarAccesoCanal(usuarioActual(principal).getId(), id);
        return canalMiembroRepository.listarPorCanal(id).stream()
                .map(m -> new MiembroConEstadoResponse(
                        m.getUsuario().getId(),
                        m.getUsuario().getNombres(),
                        m.getUsuario().getApellidos(),
                        AreaMapper.aResponse(m.getUsuario().getArea()),
                        presenciaService.obtenerEstado(m.getUsuario().getId()),
                        m.getAsignadoEn()))
                .toList();
    }

    @GetMapping("/{id}/turno")
    public ResponseEntity<TurnoActualResponse> turnoActual(@PathVariable Long id, Principal principal) {
        String sala = vozService.validarAccesoCanal(usuarioActual(principal).getId(), id);
        return turnoService.turnoActual(sala)
                .map(t -> ResponseEntity.ok(new TurnoActualResponse(t.getUsuarioId(), t.getNombreCompleto())))
                .orElse(ResponseEntity.noContent().build());
    }

    @PostMapping("/{id}/turno")
    public void tomarTurno(@PathVariable Long id, Principal principal) {
        Usuario usuario = usuarioActual(principal);
        String sala = vozService.validarAccesoCanal(usuario.getId(), id);
        String nombreCompleto = usuario.getNombres() + " " + usuario.getApellidos();
        turnoService.tomar(sala, usuario.getId(), nombreCompleto, usuario.getRol() == Rol.ADMINISTRADOR);
    }

    @PutMapping("/{id}/turno")
    public void renovarTurno(@PathVariable Long id, Principal principal) {
        Usuario usuario = usuarioActual(principal);
        turnoService.renovar(vozService.validarAccesoCanal(usuario.getId(), id), usuario.getId());
    }

    @DeleteMapping("/{id}/turno")
    public void liberarTurno(@PathVariable Long id, Principal principal) {
        turnoService.liberar("canal-" + id, usuarioActual(principal).getId());
    }

    private Usuario usuarioActual(Principal principal) {
        return usuarioRepository.findByUsername(principal.getName()).orElseThrow();
    }
}
