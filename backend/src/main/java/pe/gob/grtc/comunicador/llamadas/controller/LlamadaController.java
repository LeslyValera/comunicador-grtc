package pe.gob.grtc.comunicador.llamadas.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.llamadas.dto.IniciarLlamadaRequest;
import pe.gob.grtc.comunicador.llamadas.dto.LlamadaResponse;
import pe.gob.grtc.comunicador.llamadas.service.LlamadaService;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;
import pe.gob.grtc.comunicador.voz.service.TurnoService;

import java.security.Principal;

@RestController
@RequestMapping("/api/app/llamadas")
public class LlamadaController {

    private final LlamadaService llamadaService;
    private final TurnoService turnoService;
    private final UsuarioRepository usuarioRepository;

    public LlamadaController(LlamadaService llamadaService, TurnoService turnoService,
                             UsuarioRepository usuarioRepository) {
        this.llamadaService = llamadaService;
        this.turnoService = turnoService;
        this.usuarioRepository = usuarioRepository;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public LlamadaResponse iniciar(@Valid @RequestBody IniciarLlamadaRequest request, Principal principal) {
        return llamadaService.iniciar(usuarioActual(principal).getId(), request.destinatarioId());
    }

    @PostMapping("/{id}/aceptar")
    public LlamadaResponse aceptar(@PathVariable Long id, Principal principal) {
        return llamadaService.aceptar(id, usuarioActual(principal).getId());
    }

    @PostMapping("/{id}/rechazar")
    public void rechazar(@PathVariable Long id, Principal principal) {
        llamadaService.rechazar(id, usuarioActual(principal).getId());
    }

    @DeleteMapping("/{id}")
    public void finalizar(@PathVariable Long id, Principal principal) {
        llamadaService.finalizar(id, usuarioActual(principal).getId());
    }

    @PostMapping("/{id}/turno")
    public void tomarTurno(@PathVariable Long id, Principal principal) {
        Usuario usuario = usuarioActual(principal);
        llamadaService.validarParticipante(id, usuario.getId());
        turnoService.tomar("llamada-" + id, usuario.getId(),
                usuario.getNombres() + " " + usuario.getApellidos(), false);
    }

    @PutMapping("/{id}/turno")
    public void renovarTurno(@PathVariable Long id, Principal principal) {
        Usuario usuario = usuarioActual(principal);
        llamadaService.validarParticipante(id, usuario.getId());
        turnoService.renovar("llamada-" + id, usuario.getId());
    }

    @DeleteMapping("/{id}/turno")
    public void liberarTurno(@PathVariable Long id, Principal principal) {
        turnoService.liberar("llamada-" + id, usuarioActual(principal).getId());
    }

    private Usuario usuarioActual(Principal principal) {
        return usuarioRepository.findByUsername(principal.getName()).orElseThrow();
    }
}
