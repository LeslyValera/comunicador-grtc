package pe.gob.grtc.comunicador.ingresos.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import pe.gob.grtc.comunicador.ingresos.entity.RegistroIngreso;

public interface RegistroIngresoRepository
        extends JpaRepository<RegistroIngreso, Long>, JpaSpecificationExecutor<RegistroIngreso> {
}
