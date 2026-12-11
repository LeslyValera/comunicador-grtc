package pe.gob.grtc.comunicador.canales.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import pe.gob.grtc.comunicador.canales.entity.CanalMiembro;
import pe.gob.grtc.comunicador.canales.entity.CanalMiembroId;

import java.util.List;

public interface CanalMiembroRepository extends JpaRepository<CanalMiembro, CanalMiembroId> {

    @Query("""
            select m from CanalMiembro m
            join fetch m.usuario u
            join fetch u.area
            where m.id.canalId = :canalId
            order by u.apellidos, u.nombres
            """)
    List<CanalMiembro> listarPorCanal(@Param("canalId") Long canalId);

    @Query("""
            select m from CanalMiembro m
            join fetch m.canal c
            where m.id.usuarioId = :usuarioId and c.activo = true
            order by c.nombre
            """)
    List<CanalMiembro> findActivosByUsuario(@Param("usuarioId") Long usuarioId);

    @Query("select m from CanalMiembro m join fetch m.canal where m.id.usuarioId = :usuarioId")
    List<CanalMiembro> findByUsuarioId(@Param("usuarioId") Long usuarioId);

    @Query("select m.id.usuarioId from CanalMiembro m where m.id.canalId = :canalId")
    List<Long> findUsuarioIdsByCanalId(@Param("canalId") Long canalId);
}
