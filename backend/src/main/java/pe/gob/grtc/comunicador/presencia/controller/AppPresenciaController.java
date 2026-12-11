package pe.gob.grtc.comunicador.presencia.controller;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.presencia.dto.EstadoRequest;
import pe.gob.grtc.comunicador.presencia.entity.EstadoVoz;
import pe.gob.grtc.comunicador.presencia.service.PresenciaService;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;

import java.security.Principal;

@RestController
@RequestMapping("/api/app/presencia")
public class AppPresenciaController {

    private final PresenciaService presenciaService;
    private final UsuarioRepository usuarioRepository;

    public AppPresenciaController(PresenciaService presenciaService, UsuarioRepository usuarioRepository) {
        this.presenciaService = presenciaService;
        this.usuarioRepository = usuarioRepository;
    }

    @PostMapping("/latido")
    public ResponseEntity<Void> latido(Principal principal) {
        presenciaService.registrarLatido(idDesde(principal));
        return ResponseEntity.ok().build();
    }

    @PutMapping("/estado")
    public ResponseEntity<Void> cambiarEstado(@Valid @RequestBody EstadoRequest request,
                                              Principal principal) {
        EstadoVoz estado = request.estado();
        if (estado == EstadoVoz.DESCONECTADO) {
            throw new java.lang.IllegalArgumentException("Estado no válido");
        }
        presenciaService.cambiarEstado(idDesde(principal), estado);
        return ResponseEntity.ok().build();
    }

    private Long idDesde(Principal principal) {
        return usuarioRepository.findByUsername(principal.getName())
                .orElseThrow().getId();
    }
}
