package pe.gob.grtc.comunicador.voz.client;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
public class LiveKitClient {

    private static final Logger log = LoggerFactory.getLogger(LiveKitClient.class);
    private static final long TOKEN_CLIENTE_SEGUNDOS = 8L * 60 * 60;
    private static final long TOKEN_ADMIN_SEGUNDOS = 2L * 60;
    private static final int CONEXION_MS = 2000;
    private static final int LECTURA_MS = 3000;

    private final String urlPublica;
    private final String apiKey;
    private final SecretKey secreto;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public LiveKitClient(
            @Value("${livekit.url-publica}") String urlPublica,
            @Value("${livekit.url-api}") String urlApi,
            @Value("${livekit.api-key}") String apiKey,
            @Value("${livekit.api-secret}") String apiSecret,
            ObjectMapper objectMapper) {
        this.urlPublica = urlPublica;
        this.apiKey = apiKey;
        this.secreto = Keys.hmacShaKeyFor(apiSecret.getBytes(StandardCharsets.UTF_8));
        this.objectMapper = objectMapper;
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(CONEXION_MS);
        fabrica.setReadTimeout(LECTURA_MS);
        this.restClient = RestClient.builder().baseUrl(urlApi).requestFactory(fabrica).build();
    }

    public String generarTokenSala(Long usuarioId, String nombreCompleto, String sala, boolean canPublish) {
        Instant ahora = Instant.now();
        return Jwts.builder()
                .issuer(apiKey)
                .subject(String.valueOf(usuarioId))
                .id(UUID.randomUUID().toString())
                .issuedAt(Date.from(ahora))
                .notBefore(Date.from(ahora))
                .expiration(Date.from(ahora.plusSeconds(TOKEN_CLIENTE_SEGUNDOS)))
                .claim("name", nombreCompleto)
                .claim("video", Map.of(
                        "room", sala,
                        "roomJoin", true,
                        "canPublish", canPublish,
                        "canSubscribe", true
                ))
                .signWith(secreto)
                .compact();
    }

    public String getUrlPublica() {
        return urlPublica;
    }

    public boolean actualizarPermisos(String sala, Long usuarioId, boolean canPublish) {
        Map<String, Object> body = Map.of(
                "room", sala,
                "identity", String.valueOf(usuarioId),
                "permission", Map.of("canPublish", canPublish, "canSubscribe", true)
        );
        return llamar("/twirp/livekit.RoomService/UpdateParticipant", sala, body);
    }

    public void enviarDatos(String sala, Object payload) {
        enviarDatosA(sala, payload, List.of());
    }

    public void enviarDatosA(String sala, Object payload, List<String> destinatarios) {
        try {
            String json = objectMapper.writeValueAsString(payload);
            String b64 = Base64.getEncoder().encodeToString(json.getBytes(StandardCharsets.UTF_8));
            Map<String, Object> body = new HashMap<>();
            body.put("room", sala);
            body.put("data", b64);
            body.put("kind", "RELIABLE");
            if (!destinatarios.isEmpty()) {
                body.put("destinationIdentities", destinatarios);
            }
            llamar("/twirp/livekit.RoomService/SendData", sala, body);
        } catch (JsonProcessingException e) {
            log.warn("No se pudo serializar el mensaje para la sala {}: {}", sala, e.getMessage());
        }
    }

    public void removerParticipante(String sala, Long usuarioId) {
        Map<String, Object> body = Map.of(
                "room", sala,
                "identity", String.valueOf(usuarioId)
        );
        llamar("/twirp/livekit.RoomService/RemoveParticipant", sala, body);
    }

    private String generarTokenAdmin(String sala) {
        Instant ahora = Instant.now();
        Map<String, Object> videoClaims = sala != null
                ? Map.of("roomAdmin", true, "room", sala)
                : Map.of("roomAdmin", true);
        return Jwts.builder()
                .issuer(apiKey)
                .subject(apiKey)
                .issuedAt(Date.from(ahora))
                .expiration(Date.from(ahora.plusSeconds(TOKEN_ADMIN_SEGUNDOS)))
                .claim("video", videoClaims)
                .signWith(secreto)
                .compact();
    }

    private boolean llamar(String ruta, String sala, Object body) {
        try {
            restClient.post()
                    .uri(ruta)
                    .header("Authorization", "Bearer " + generarTokenAdmin(sala))
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(body)
                    .retrieve()
                    .toBodilessEntity();
            return true;
        } catch (Exception e) {
            log.warn("LiveKit no respondió en {} (sala {}): {}", ruta, sala, e.getMessage());
            return false;
        }
    }
}
