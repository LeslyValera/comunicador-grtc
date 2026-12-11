package pe.gob.grtc.comunicador.canales.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import pe.gob.grtc.comunicador.canales.dto.AsignarMiembrosRequest;
import pe.gob.grtc.comunicador.canales.dto.MiembroResponse;
import pe.gob.grtc.comunicador.canales.service.CanalMiembroService;

import java.util.List;

@RestController
@RequestMapping("/api/admin/canales/{canalId}/miembros")
public class CanalMiembroController {

    private final CanalMiembroService canalMiembroService;

    public CanalMiembroController(CanalMiembroService canalMiembroService) {
        this.canalMiembroService = canalMiembroService;
    }

    @GetMapping
    public List<MiembroResponse> listar(@PathVariable Long canalId) {
        return canalMiembroService.listar(canalId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void asignar(@PathVariable Long canalId, @Valid @RequestBody AsignarMiembrosRequest request) {
        canalMiembroService.asignar(canalId, request);
    }

    @DeleteMapping("/{usuarioId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void retirar(@PathVariable Long canalId, @PathVariable Long usuarioId) {
        canalMiembroService.retirar(canalId, usuarioId);
    }
}
