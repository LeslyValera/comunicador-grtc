package pe.gob.grtc.comunicador.llamadas.dto;

import pe.gob.grtc.comunicador.llamadas.model.EstadoLlamada;

public record LlamadaResponse(long id, EstadoLlamada estado) {
}
