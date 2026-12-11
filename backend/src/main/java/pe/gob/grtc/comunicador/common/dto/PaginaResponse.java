package pe.gob.grtc.comunicador.common.dto;

import org.springframework.data.domain.Page;

import java.util.List;

public record PaginaResponse<T>(
        List<T> contenido,
        long total,
        int pagina,
        int tamano,
        int totalPaginas
) {
    public static <T> PaginaResponse<T> de(Page<T> pagina) {
        return new PaginaResponse<>(
                pagina.getContent(),
                pagina.getTotalElements(),
                pagina.getNumber(),
                pagina.getSize(),
                pagina.getTotalPages()
        );
    }
}
