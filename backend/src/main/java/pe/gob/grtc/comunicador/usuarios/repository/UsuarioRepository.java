package pe.gob.grtc.comunicador.usuarios.repository;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import pe.gob.grtc.comunicador.usuarios.entity.EstadoUsuario;
import pe.gob.grtc.comunicador.usuarios.entity.Usuario;

import java.util.List;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long>, JpaSpecificationExecutor<Usuario> {

    Optional<Usuario> findByUsername(String username);

    boolean existsByUsername(String username);

    long countByEstado(EstadoUsuario estado);

    @Override
    @EntityGraph(attributePaths = "area")
    List<Usuario> findAll(Sort sort);

    @Override
    @EntityGraph(attributePaths = "area")
    Page<Usuario> findAll(Specification<Usuario> spec, Pageable pageable);
}
