package edu.ifsp.delivery.api;

import java.net.URI;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.PlatformTransactionManager;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import edu.ifsp.delivery.modelo.Cliente;
import edu.ifsp.delivery.modelo.DadosEntrega;
import edu.ifsp.delivery.modelo.Pedido;
import edu.ifsp.delivery.modelo.PedidoItem;
import edu.ifsp.delivery.modelo.PedidoStatus;
import edu.ifsp.delivery.modelo.Prato;
import edu.ifsp.delivery.persistencia.ClienteRepositorio;
import edu.ifsp.delivery.persistencia.PedidoRepositorio;
import edu.ifsp.delivery.persistencia.PratoRepositorio;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

@RestController
@RequestMapping(path = "/api/pedido", produces = "application/json")
@Transactional(readOnly = true)
public class PedidoRestController {
	@Autowired
	private PedidoRepositorio repo;

	@Autowired
	private ClienteRepositorio clienteRepo;

	@Autowired
	private PratoRepositorio pratoRepo;

	@Autowired
	private PlatformTransactionManager transactionManager;

	public record ItemDTO(
			Integer id,
			Integer pratoId,
			String descricao,
			int quantidade,
			double precoUnitario,
			double subtotal) {
	}

	public record PedidoResumoDTO(
			Integer id,
			Date dataCriacao,
			Integer clienteId,
			String clienteNome,
			double total,
			int quantidadeItens,
			PedidoStatus status) {
	}

	public record PedidoDetalheDTO(
			Integer id,
			Date dataCriacao,
			Integer clienteId,
			String clienteNome,
			double total,
			int quantidadeItens,
			List<ItemDTO> itens,
			PedidoStatus status,
			DadosEntrega entrega,
			String codigoAcompanhamento) {
	}

	@GetMapping
	public List<PedidoResumoDTO> listar() {
		return repo.findAll().stream().map(this::toResumo).toList();
	}

	@GetMapping("/{id}")
	public ResponseEntity<PedidoDetalheDTO> findById(@PathVariable("id") Integer id) {
		return repo.findById(id)
				.map(pedido -> ResponseEntity.ok(toDetalhe(pedido)))
				.orElseGet(() -> ResponseEntity.notFound().build());
	}

	public record PedidoCreateRequest(
			@NotNull Integer clienteId,
			@NotEmpty List<@NotNull @Valid ItemCreateRequest> itens) {
	}

	public record ItemCreateRequest(
			@NotNull Integer pratoId,
			@Positive int quantidade) {
	}

	@PostMapping(consumes = "application/json")
	@Transactional
	public ResponseEntity<PedidoDetalheDTO> criar(@Valid @RequestBody PedidoCreateRequest request) {
		Cliente cliente = clienteRepo.findById(request.clienteId())
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Cliente não encontrado"));

		Pedido salvo = repo.save(montarPedido(cliente, request.itens()));
		URI location = ServletUriComponentsBuilder.fromCurrentRequest().path("/{id}")
				.buildAndExpand(salvo.getId()).toUri();
		return ResponseEntity.created(location).body(toDetalhe(salvo));
	}

	public record PedidoVisitanteRequest(
			@NotNull UUID identificadorEnvio,
			@NotNull @Valid DadosEntrega entrega,
			@NotEmpty List<@NotNull @Valid ItemCreateRequest> itens) {
	}

	public record PedidoPublicoDTO(
			Integer id, Date dataCriacao, double total, List<ItemDTO> itens,
			PedidoStatus status, String codigoAcompanhamento) {
	}

	@PostMapping("/visitante")
	@Transactional(propagation = Propagation.NOT_SUPPORTED)
	public ResponseEntity<PedidoPublicoDTO> criarVisitante(@Valid @RequestBody PedidoVisitanteRequest request) {
		String identificador = request.identificadorEnvio().toString();
		TransactionTemplate transacao = new TransactionTemplate(transactionManager);
		PedidoPublicoDTO resposta;

		try {
			resposta = transacao.execute(status -> repo.findByIdentificadorEnvio(identificador)
					.map(this::toPublico)
					.orElseGet(() -> salvarVisitante(request, identificador)));
		} catch (DataIntegrityViolationException ex) {
			// Um envio concorrente pode ter usado o mesmo identificador.
			resposta = transacao.execute(status -> repo.findByIdentificadorEnvio(identificador)
					.map(this::toPublico)
					.orElseThrow(() -> ex));
		}

		return ResponseEntity.status(HttpStatus.CREATED).cacheControl(CacheControl.noStore()).body(resposta);
	}

	private PedidoPublicoDTO salvarVisitante(PedidoVisitanteRequest request, String identificador) {
		Cliente visitante = new Cliente();
		visitante.setNome(request.entrega().nome());
		visitante.setAtivo(true);

		Pedido pedido = montarPedido(visitante, request.itens());
		pedido.setCliente(clienteRepo.save(visitante));
		pedido.setEntrega(request.entrega());
		pedido.setIdentificadorEnvio(identificador);
		pedido.setCodigoAcompanhamento(UUID.randomUUID().toString());
		return toPublico(repo.saveAndFlush(pedido));
	}

	@GetMapping("/acompanhar/{codigo}")
	public ResponseEntity<PedidoPublicoDTO> acompanhar(@PathVariable("codigo") String codigo) {
		PedidoPublicoDTO resposta = repo.findByCodigoAcompanhamento(codigo)
				.map(this::toPublico)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
		return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(resposta);
	}

	public record StatusRequest(@NotNull PedidoStatus status) {
	}

	@PutMapping("/{id}/status")
	@Transactional
	public PedidoDetalheDTO atualizarStatus(@PathVariable("id") Integer id, @Valid @RequestBody StatusRequest request) {
		Pedido pedido = repo.buscarParaAtualizar(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
		if (pedido.getStatus() == null || pedido.getStatus().proximo() != request.status()) {
			throw new ResponseStatusException(HttpStatus.CONFLICT, "Transição de status inválida");
		}
		pedido.setStatus(request.status());
		return toDetalhe(pedido);
	}

	private Pedido montarPedido(Cliente cliente, List<ItemCreateRequest> itens) {
		Pedido pedido = new Pedido();
		pedido.setCliente(cliente);
		pedido.setDataCriacao(new Date());
		pedido.setStatus(PedidoStatus.RECEBIDO);

		for (ItemCreateRequest itemReq : itens) {
			Prato prato = pratoRepo.findById(itemReq.pratoId())
					.orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Prato não encontrado"));

			PedidoItem item = new PedidoItem();
			item.setPrato(prato);
			item.setPrecoRegistrado(prato.getPreco());
			item.setQuantidade(itemReq.quantidade());
			item.setPedido(pedido);
			pedido.getItens().add(item);
		}

		return pedido;
	}

	private PedidoPublicoDTO toPublico(Pedido pedido) {
		PedidoDetalheDTO detalhe = toDetalhe(pedido);
		return new PedidoPublicoDTO(detalhe.id(), detalhe.dataCriacao(), detalhe.total(), detalhe.itens(),
				detalhe.status(), pedido.getCodigoAcompanhamento());
	}

	@DeleteMapping("/{id}")
	@Transactional
	public ResponseEntity<Void> deletar(@PathVariable("id") Integer id) {
		if (!repo.existsById(id)) {
			return ResponseEntity.notFound().build();
		}
		repo.deleteById(id);
		return ResponseEntity.noContent().build();
	}

	private PedidoResumoDTO toResumo(Pedido pedido) {
		double total = 0;
		int quantidade = 0;

		for (PedidoItem item : pedido.getItens()) {
			total += item.getPrecoUnitario() * item.getQuantidade();
			quantidade += item.getQuantidade();
		}

		return new PedidoResumoDTO(
				pedido.getId(),
				pedido.getDataCriacao(),
				pedido.getCliente().getId(),
				pedido.getCliente().getNome(),
				total,
				quantidade,
				pedido.getStatus());
	}

	private PedidoDetalheDTO toDetalhe(Pedido pedido) {
		double total = 0;
		int quantidade = 0;
		List<ItemDTO> itens = new ArrayList<>();

		for (PedidoItem item : pedido.getItens()) {
			double precoUnitario = item.getPrecoUnitario();
			double subtotal = precoUnitario * item.getQuantidade();

			total += subtotal;
			quantidade += item.getQuantidade();

			itens.add(new ItemDTO(
					item.getId(),
					item.getPrato().getId(),
					item.getPrato().getDescricao(),
					item.getQuantidade(),
					precoUnitario,
					subtotal));
		}

		return new PedidoDetalheDTO(
				pedido.getId(),
				pedido.getDataCriacao(),
				pedido.getCliente().getId(),
				pedido.getCliente().getNome(),
				total,
				quantidade,
				itens,
				pedido.getStatus(),
				pedido.getEntrega(),
				pedido.getCodigoAcompanhamento());
	}
}
