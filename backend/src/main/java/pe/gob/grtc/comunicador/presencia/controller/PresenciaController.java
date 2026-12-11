package pe.gob.grtc.comunicador.presencia.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.presencia.dto.UsuarioConectadoResponse;
import pe.gob.grtc.comunicador.presencia.service.PresenciaService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/conectados")
public class PresenciaController {

    private final PresenciaService presenciaService;

    public PresenciaController(PresenciaService presenciaService) {
        this.presenciaService = presenciaService;
    }

    @GetMapping
    public List<UsuarioConectadoResponse> listarConectados() {
        return presenciaService.listarConectados();
    }
}
