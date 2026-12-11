package pe.gob.grtc.comunicador.ingresos.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.auth.dto.Origen;
import pe.gob.grtc.comunicador.common.dto.PaginaResponse;
import pe.gob.grtc.comunicador.ingresos.dto.RegistroIngresoResponse;
import pe.gob.grtc.comunicador.ingresos.entity.MotivoIngreso;
import pe.gob.grtc.comunicador.ingresos.entity.RegistroIngreso;
import pe.gob.grtc.comunicador.ingresos.entity.ResultadoIngreso;
import pe.gob.grtc.comunicador.ingresos.mapper.RegistroIngresoMapper;
import pe.gob.grtc.comunicador.ingresos.repository.RegistroIngresoRepository;

import java.time.LocalDate;
import java.time.LocalTime;

@Service
public class RegistroIngresoService {

    private static final Logger log = LoggerFactory.getLogger(RegistroIngresoService.class);

    private final RegistroIngresoRepository registroIngresoRepository;

    public RegistroIngresoService(RegistroIngresoRepository registroIngresoRepository) {
        this.registroIngresoRepository = registroIngresoRepository;
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void registrar(Long usuarioId, String usernameTentado, Origen origen,
                          String dispositivo, ResultadoIngreso resultado, MotivoIngreso motivo) {
        RegistroIngreso r = new RegistroIngreso();
        r.setUsuarioId(usuarioId);
        r.setUsernameTentado(usernameTentado);
        r.setOrigen(origen);
        r.setDispositivo(dispositivo);
        r.setResultado(resultado);
        r.setMotivo(motivo);
        registroIngresoRepository.save(r);
    }

    @Transactional(readOnly = true)
    public PaginaResponse<RegistroIngresoResponse> listar(
            LocalDate desde, LocalDate hasta, String usuario,
            String resultado, String origen, int page, int size) {

        Specification<RegistroIngreso> spec = construirEspecificacion(desde, hasta, usuario, resultado, origen);
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "fechaHora"));
        return PaginaResponse.de(
                registroIngresoRepository.findAll(spec, pageable)
                        .map(RegistroIngresoMapper::aResponse)
        );
    }

    private static Specification<RegistroIngreso> construirEspecificacion(
            LocalDate desde, LocalDate hasta, String usuario, String resultado, String origen) {

        return Specification
                .where(desde != null ? desdeFecha(desde) : null)
                .and(hasta != null ? hastaFecha(hasta) : null)
                .and(usuario != null && !usuario.isBlank() ? buscarUsuario(usuario.strip()) : null)
                .and(resultado != null && !resultado.isBlank() ? tieneResultado(resultado.strip()) : null)
                .and(origen != null && !origen.isBlank() ? tieneOrigen(origen.strip()) : null);
    }

    private static Specification<RegistroIngreso> desdeFecha(LocalDate fecha) {
        return (root, query, cb) ->
                cb.greaterThanOrEqualTo(root.get("fechaHora"), fecha.atStartOfDay());
    }

    private static Specification<RegistroIngreso> hastaFecha(LocalDate fecha) {
        return (root, query, cb) ->
                cb.lessThanOrEqualTo(root.get("fechaHora"), fecha.atTime(LocalTime.MAX));
    }

    private static Specification<RegistroIngreso> buscarUsuario(String texto) {
        return (root, query, cb) ->
                cb.like(cb.lower(root.get("usernameTentado")), "%" + texto.toLowerCase() + "%");
    }

    private static Specification<RegistroIngreso> tieneResultado(String valor) {
        return (root, query, cb) -> {
            if ("EXITOSO".equalsIgnoreCase(valor)) {
                return cb.equal(root.get("resultado"), ResultadoIngreso.EXITOSO);
            }
            try {
                MotivoIngreso motivo = MotivoIngreso.valueOf(valor.toUpperCase());
                return cb.and(
                        cb.equal(root.get("resultado"), ResultadoIngreso.FALLIDO),
                        cb.equal(root.get("motivo"), motivo)
                );
            } catch (IllegalArgumentException e) {
                log.warn("Valor de resultado desconocido en filtro: {}", valor);
                return cb.conjunction();
            }
        };
    }

    private static Specification<RegistroIngreso> tieneOrigen(String valor) {
        return (root, query, cb) -> {
            try {
                return cb.equal(root.get("origen"), Origen.valueOf(valor.toUpperCase()));
            } catch (IllegalArgumentException e) {
                log.warn("Valor de origen desconocido en filtro: {}", valor);
                return cb.conjunction();
            }
        };
    }
}
