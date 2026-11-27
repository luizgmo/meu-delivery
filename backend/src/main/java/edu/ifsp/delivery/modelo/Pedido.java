package edu.ifsp.delivery.modelo;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Embedded;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;

@Entity
public class Pedido {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	@Enumerated(EnumType.STRING)
	@JdbcTypeCode(SqlTypes.VARCHAR)
	@Column(length = 30)
	private PedidoStatus status;

	@Embedded
	private DadosEntrega entrega;

	@Column(length = 36, unique = true)
	private String identificadorEnvio;

	@Column(length = 36, unique = true)
	private String codigoAcompanhamento;
	
	@Column(name = "dt_criacao")
	private Date dataCriacao;
	
	@ManyToOne
	private Cliente cliente;
	
	@OneToMany(mappedBy = "pedido", cascade = CascadeType.ALL, orphanRemoval = true)
	private List<PedidoItem> itens = new ArrayList<>();
	
	public List<PedidoItem> getItens() {
		return itens;
	}

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public Date getDataCriacao() {
		return dataCriacao;
	}

	public void setDataCriacao(Date dataCriacao) {
		this.dataCriacao = dataCriacao;
	}

	public Cliente getCliente() {
		return cliente;
	}

	public void setCliente(Cliente cliente) {
		this.cliente = cliente;
	}


	public PedidoStatus getStatus() {
		return status;
	}

	public void setStatus(PedidoStatus status) {
		this.status = status;
	}

	public DadosEntrega getEntrega() {
		return entrega;
	}

	public void setEntrega(DadosEntrega entrega) {
		this.entrega = entrega;
	}

	public String getCodigoAcompanhamento() {
		return codigoAcompanhamento;
	}

	public void setCodigoAcompanhamento(String codigoAcompanhamento) {
		this.codigoAcompanhamento = codigoAcompanhamento;
	}

	public String getIdentificadorEnvio() {
		return identificadorEnvio;
	}

	public void setIdentificadorEnvio(String identificadorEnvio) {
		this.identificadorEnvio = identificadorEnvio;
	}
}
