package pe.gob.grtc.comunicador.presencia.service;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import pe.gob.grtc.comunicador.auth.dto.Origen;
import pe.gob.grtc.comunicador.common.exception.CredencialesInvalidasException;
import pe.gob.grtc.comunicador.presencia.entity.Sesion;
import pe.gob.grtc.comunicador.presencia.repository.SesionRepository;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Optional;

@Service
public class SesionService {

    private static final int DURACION_DIAS = 90;

    private final SesionRepository sesionRepository;

    public SesionService(SesionRepository sesionRepository) {
        this.sesionRepository = sesionRepository;
    }

    @Transactional
    public String crear(Usuario usuario, Origen origen, String dispositivo) {
        String tokenPlano = generarToken();
        Sesion sesion = new Sesion();
        sesion.setUsuario(usuario);
        sesion.setTokenRefrescoHash(sha256(tokenPlano));
        sesion.setOrigen(origen);
        sesion.setDispositivo(dispositivo);
        sesion.setExpiraEn(LocalDateTime.now().plusDays(DURACION_DIAS));
        sesionRepository.save(sesion);
        return tokenPlano;
    }

    @Transactional
    public String renovar(String tokenPlano) {
        Sesion sesion = buscarActiva(tokenPlano)
                .orElseThrow(() -> new CredencialesInvalidasException("Sesión inválida o vencida"));
        sesion.setRevocadoEn(LocalDateTime.now());
        sesionRepository.save(sesion);
        return crear(sesion.getUsuario(), sesion.getOrigen(), sesion.getDispositivo());
    }

    @Transactional
    public Optional<Long> revocar(String tokenPlano) {
        Optional<Sesion> opt = sesionRepository.findByTokenRefrescoHash(sha256(tokenPlano));
        opt.ifPresent(s -> {
            s.setRevocadoEn(LocalDateTime.now());
            sesionRepository.save(s);
        });
        return opt.map(s -> s.getUsuario().getId());
    }

    @Transactional
    public void revocarTodas(Long usuarioId) {
        sesionRepository.revocarTodas(usuarioId, LocalDateTime.now());
    }

    @Transactional(readOnly = true)
    public Optional<Sesion> buscarActiva(String tokenPlano) {
        return sesionRepository.findByTokenRefrescoHash(sha256(tokenPlano))
                .filter(s -> s.getRevocadoEn() == null && s.getExpiraEn().isAfter(LocalDateTime.now()));
    }

    private static String generarToken() {
        byte[] bytes = new byte[32];
        new SecureRandom().nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }

    public static String sha256(String input) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(input.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 no disponible", e);
        }
    }
}
