package edu.ifsp.delivery.persistencia;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import edu.ifsp.delivery.modelo.Pedido;
import jakarta.persistence.LockModeType;

public interface PedidoRepositorio extends JpaRepository<Pedido, Integer> {
	Optional<Pedido> findByCodigoAcompanhamento(String codigo);
	Optional<Pedido> findByIdentificadorEnvio(String identificador);

	@Lock(LockModeType.PESSIMISTIC_WRITE)
	@Query("select p from Pedido p where p.id = :id")
	Optional<Pedido> buscarParaAtualizar(@Param("id") Integer id);
}
