package pe.gob.grtc.comunicador.voz.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;
import pe.gob.grtc.comunicador.voz.dto.TokenVozRequest;
import pe.gob.grtc.comunicador.voz.dto.TokenVozResponse;
import pe.gob.grtc.comunicador.voz.service.VozService;

import java.security.Principal;

@RestController
@RequestMapping("/api/app/voz")
public class VozController {

    private final VozService vozService;
    private final UsuarioRepository usuarioRepository;

    public VozController(VozService vozService, UsuarioRepository usuarioRepository) {
        this.vozService = vozService;
        this.usuarioRepository = usuarioRepository;
    }

    @PostMapping("/token")
    public TokenVozResponse obtenerToken(@Valid @RequestBody TokenVozRequest request,
                                         Principal principal) {
        Usuario usuario = usuarioRepository.findByUsername(principal.getName()).orElseThrow();
        return vozService.getToken(usuario, request.tipo(), request.id());
    }
}
