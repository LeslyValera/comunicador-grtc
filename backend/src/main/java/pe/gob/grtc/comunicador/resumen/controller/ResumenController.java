package pe.gob.grtc.comunicador.resumen.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.resumen.dto.ResumenResponse;
import pe.gob.grtc.comunicador.resumen.service.ResumenService;

@RestController
@RequestMapping("/api/admin/resumen")
public class ResumenController {

    private final ResumenService resumenService;

    public ResumenController(ResumenService resumenService) {
        this.resumenService = resumenService;
    }

    @GetMapping
    public ResumenResponse obtener() {
        return resumenService.obtener();
    }
}
