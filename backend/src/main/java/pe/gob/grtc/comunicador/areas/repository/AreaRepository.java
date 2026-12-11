package pe.gob.grtc.comunicador.areas.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import pe.gob.grtc.comunicador.areas.entity.Area;

public interface AreaRepository extends JpaRepository<Area, Long> {

    boolean existsByNombre(String nombre);

    boolean existsByNombreAndIdNot(String nombre, Long id);
}
