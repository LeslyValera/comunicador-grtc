package pe.gob.grtc.comunicador.canales.controller;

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
import pe.gob.grtc.comunicador.canales.dto.CanalRequest;
import pe.gob.grtc.comunicador.canales.dto.CanalResponse;
import pe.gob.grtc.comunicador.canales.service.CanalService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/canales")
public class CanalController {

    private final CanalService canalService;

    public CanalController(CanalService canalService) {
        this.canalService = canalService;
    }

    @GetMapping
    public List<CanalResponse> listar(@RequestParam(required = false) Boolean activo) {
        return canalService.listar(activo);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CanalResponse crear(@Valid @RequestBody CanalRequest request) {
        return canalService.crear(request);
    }

    @PutMapping("/{id}")
    public CanalResponse editar(@PathVariable Long id, @Valid @RequestBody CanalRequest request) {
        return canalService.editar(id, request);
    }

    @PutMapping("/{id}/desactivar")
    public CanalResponse desactivar(@PathVariable Long id) {
        return canalService.desactivar(id);
    }

    @PutMapping("/{id}/activar")
    public CanalResponse activar(@PathVariable Long id) {
        return canalService.activar(id);
    }
}
