package pe.gob.grtc.comunicador.presencia.component;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import pe.gob.grtc.comunicador.presencia.entity.EstadoVoz;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Component
public class PresenciaEnMemoria {

    private static final Duration TIMEOUT = Duration.ofSeconds(45);

    private final ConcurrentHashMap<Long, Instant> ultimoLatido = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<Long, EstadoVoz> estados = new ConcurrentHashMap<>();
    private final ConcurrentHashMap<Long, Instant> conectadoDesde = new ConcurrentHashMap<>();

    public void registrarLatido(Long usuarioId) {
        Instant ahora = Instant.now();
        Instant anterior = ultimoLatido.put(usuarioId, ahora);
        if (anterior == null || ahora.isAfter(anterior.plus(TIMEOUT))) {
            conectadoDesde.put(usuarioId, ahora);
        }
        estados.putIfAbsent(usuarioId, EstadoVoz.DISPONIBLE);
    }

    public void cambiarEstado(Long usuarioId, EstadoVoz estado) {
        estados.put(usuarioId, estado);
        registrarLatido(usuarioId);
    }

    public EstadoVoz obtenerEstado(Long usuarioId) {
        if (!estaConectado(usuarioId)) {
            return EstadoVoz.DESCONECTADO;
        }
        return estados.getOrDefault(usuarioId, EstadoVoz.DISPONIBLE);
    }

    public EstadoVoz estadoDeclarado(Long usuarioId) {
        return estados.getOrDefault(usuarioId, EstadoVoz.DISPONIBLE);
    }

    public boolean estaConectado(Long usuarioId) {
        Instant ultimo = ultimoLatido.get(usuarioId);
        return ultimo != null && !Instant.now().isAfter(ultimo.plus(TIMEOUT));
    }

    public Set<Long> usuariosConectados() {
        Instant limite = Instant.now().minus(TIMEOUT);
        return ultimoLatido.entrySet().stream()
                .filter(e -> e.getValue().isAfter(limite))
                .map(Map.Entry::getKey)
                .collect(Collectors.toSet());
    }

    public Instant conectadoDesde(Long usuarioId) {
        return conectadoDesde.get(usuarioId);
    }

    public void limpiar(Long usuarioId) {
        ultimoLatido.remove(usuarioId);
        estados.remove(usuarioId);
        conectadoDesde.remove(usuarioId);
    }

    @Scheduled(fixedRate = 60_000)
    public void purgarAntiguos() {
        Instant limite = Instant.now().minus(Duration.ofHours(1));
        ultimoLatido.entrySet().removeIf(e -> e.getValue().isBefore(limite));
        conectadoDesde.keySet().removeIf(id -> !ultimoLatido.containsKey(id));
    }
}
