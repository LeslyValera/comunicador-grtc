package pe.gob.grtc.comunicador.ingresos.controller;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.common.dto.PaginaResponse;
import pe.gob.grtc.comunicador.ingresos.dto.RegistroIngresoResponse;
import pe.gob.grtc.comunicador.ingresos.service.RegistroIngresoService;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/admin/ingresos")
public class RegistroIngresoController {

    private final RegistroIngresoService registroIngresoService;

    public RegistroIngresoController(RegistroIngresoService registroIngresoService) {
        this.registroIngresoService = registroIngresoService;
    }

    @GetMapping
    public PaginaResponse<RegistroIngresoResponse> listar(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(required = false) String usuario,
            @RequestParam(required = false) String resultado,
            @RequestParam(required = false) String origen,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return registroIngresoService.listar(desde, hasta, usuario, resultado, origen, page, size);
    }
}
