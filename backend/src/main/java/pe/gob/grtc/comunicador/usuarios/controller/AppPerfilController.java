package pe.gob.grtc.comunicador.usuarios.controller;

import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.presencia.service.PresenciaService;
import pe.gob.grtc.comunicador.usuarios.dto.PerfilResponse;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;
import pe.gob.grtc.comunicador.usuarios.repository.UsuarioRepository;

import java.security.Principal;

@RestController
@RequestMapping("/api/app/perfil")
public class AppPerfilController {

    private final UsuarioRepository usuarioRepository;
    private final PresenciaService presenciaService;

    public AppPerfilController(UsuarioRepository usuarioRepository, PresenciaService presenciaService) {
        this.usuarioRepository = usuarioRepository;
        this.presenciaService = presenciaService;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public PerfilResponse obtener(Principal principal) {
        Usuario u = usuarioRepository.findByUsername(principal.getName()).orElseThrow();
        return new PerfilResponse(u.getId(), u.getNombres(), u.getApellidos(), u.getUsername(),
                u.getArea().getNombre(), u.getRol(), presenciaService.estadoDeclarado(u.getId()));
    }
}
