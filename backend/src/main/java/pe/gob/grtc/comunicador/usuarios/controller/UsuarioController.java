package pe.gob.grtc.comunicador.usuarios.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.common.dto.PaginaResponse;
import pe.gob.grtc.comunicador.usuarios.dto.CambiarPasswordAdminRequest;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioCrearRequest;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioEditarRequest;
import pe.gob.grtc.comunicador.usuarios.dto.UsuarioResponse;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.entity.Rol;
import pe.gob.grtc.comunicador.usuarios.service.UsuarioService;

import java.security.Principal;

@RestController
@RequestMapping("/api/admin/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping
    public PaginaResponse<UsuarioResponse> buscar(
            @RequestParam(required = false) String texto,
            @RequestParam(required = false) Long areaId,
            @RequestParam(required = false) Rol rol,
            @RequestParam(required = false) EstadoUsuario estado,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return usuarioService.buscar(texto, areaId, rol, estado, page, size);
    }

    @GetMapping("/{id}")
    public UsuarioResponse obtener(@PathVariable Long id) {
        return usuarioService.obtener(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioResponse registrar(@Valid @RequestBody UsuarioCrearRequest request) {
        return usuarioService.registrar(request);
    }

    @PutMapping("/{id}")
    public UsuarioResponse editar(@PathVariable Long id, @Valid @RequestBody UsuarioEditarRequest request) {
        return usuarioService.editar(id, request);
    }

    @PutMapping("/{id}/password")
    public ResponseEntity<Void> cambiarPassword(@PathVariable Long id,
                                                @Valid @RequestBody CambiarPasswordAdminRequest request) {
        usuarioService.cambiarPasswordAdmin(id, request.password());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/bloquear")
    public ResponseEntity<Void> bloquear(@PathVariable Long id, Principal principal) {
        usuarioService.bloquear(id, principal.getName());
        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/desbloquear")
    public ResponseEntity<Void> desbloquear(@PathVariable Long id) {
        usuarioService.desbloquear(id);
        return ResponseEntity.ok().build();
    }
}
