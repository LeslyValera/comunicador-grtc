package pe.gob.grtc.comunicador.areas.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.areas.dto.AreaRequest;
import pe.gob.grtc.comunicador.areas.dto.AreaResponse;
import pe.gob.grtc.comunicador.areas.service.AreaService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/areas")
public class AreaController {

    private final AreaService areaService;

    public AreaController(AreaService areaService) {
        this.areaService = areaService;
    }

    @GetMapping
    public List<AreaResponse> listar() {
        return areaService.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AreaResponse registrar(@Valid @RequestBody AreaRequest request) {
        return areaService.registrar(request);
    }

    @PutMapping("/{id}")
    public AreaResponse editar(@PathVariable Long id, @Valid @RequestBody AreaRequest request) {
        return areaService.editar(id, request);
    }
}
