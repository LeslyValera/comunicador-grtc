package pe.gob.grtc.comunicador.usuarios.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioBusquedaResponse;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;
import pe.gob.grtc.comunicador.usuarios.service.UsuarioService;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/app/usuarios")
public class AppUsuarioController {

    private final UsuarioService usuarioService;
    private final UsuarioRepository usuarioRepository;

    public AppUsuarioController(UsuarioService usuarioService, UsuarioRepository usuarioRepository) {
        this.usuarioService = usuarioService;
        this.usuarioRepository = usuarioRepository;
    }

    @GetMapping
    public List<UsuarioBusquedaResponse> buscar(@RequestParam(required = false) String texto, Principal principal) {
        Usuario yo = usuarioRepository.findByUsername(principal.getName()).orElseThrow();
        return usuarioService.buscarParaApp(texto, yo.getId());
    }
}
