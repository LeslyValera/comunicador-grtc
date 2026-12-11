package pe.gob.grtc.comunicador.canales.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.gob.grtc.comunicador.canales.entity.Canal;

import java.util.List;

public interface CanalRepository extends JpaRepository<Canal, Long> {

    boolean existsByNombre(String nombre);

    boolean existsByNombreAndIdNot(String nombre, Long id);

    List<Canal> findAllByActivoOrderByNombre(Boolean activo);

    long countByActivo(Boolean activo);
}
