package pe.gob.grtc.comunicador.alertas.controller;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.alertas.dto.AlertaRequest;
import pe.gob.grtc.comunicador.alertas.service.AlertaService;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;

import java.security.Principal;

@RestController
@RequestMapping("/api/app/alertas")
public class AlertaController {

    private final AlertaService alertaService;
    private final UsuarioRepository usuarioRepository;

    public AlertaController(AlertaService alertaService, UsuarioRepository usuarioRepository) {
        this.alertaService = alertaService;
        this.usuarioRepository = usuarioRepository;
    }

    @PostMapping
    public ResponseEntity<Void> enviarAlerta(@Valid @RequestBody AlertaRequest request,
                                              Principal principal) {
        Usuario remitente = usuarioRepository.findByUsername(principal.getName()).orElseThrow();
        alertaService.enviar(remitente.getId(), request.destinatarioId());
        return ResponseEntity.ok().build();
    }
}
