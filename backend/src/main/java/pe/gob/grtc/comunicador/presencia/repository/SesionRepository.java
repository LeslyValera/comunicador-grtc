package pe.gob.grtc.comunicador.presencia.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import pe.gob.grtc.comunicador.auth.dto.Origen;
import pe.gob.grtc.comunicador.presencia.entity.Sesion;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SesionRepository extends JpaRepository<Sesion, Long> {

    @Query("""
            SELECT s FROM Sesion s
            JOIN FETCH s.usuario u
            JOIN FETCH u.area
            WHERE s.revocadoEn IS NULL
              AND s.expiraEn > :ahora
              AND s.origen = :origen
            """)
    List<Sesion> findActivas(@Param("ahora") LocalDateTime ahora, @Param("origen") Origen origen);

    @Query("""
            SELECT COUNT(s) FROM Sesion s
            WHERE s.revocadoEn IS NULL
              AND s.expiraEn > :ahora
              AND s.origen = :origen
            """)
    long countActivas(@Param("ahora") LocalDateTime ahora, @Param("origen") Origen origen);

    @Query("SELECT s FROM Sesion s JOIN FETCH s.usuario WHERE s.tokenRefrescoHash = :hash")
    Optional<Sesion> findByTokenRefrescoHash(@Param("hash") String hash);

    @Modifying
    @Query("""
            UPDATE Sesion s SET s.revocadoEn = :ahora
            WHERE s.usuario.id = :usuarioId AND s.revocadoEn IS NULL
            """)
    int revocarTodas(@Param("usuarioId") Long usuarioId, @Param("ahora") LocalDateTime ahora);
}
