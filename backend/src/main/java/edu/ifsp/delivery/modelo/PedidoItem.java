package edu.ifsp.delivery.modelo;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

@Entity
public class PedidoItem {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Integer id;

	private Double precoRegistrado;

	private int quantidade;

	@ManyToOne
	private Prato prato;

	@ManyToOne
	private Pedido pedido;

	public Integer getId() {
		return id;
	}

	public void setId(Integer id) {
		this.id = id;
	}

	public double getPrecoUnitario() {
		return precoRegistrado == null ? prato.getPreco() : precoRegistrado;
	}

	public int getQuantidade() {
		return quantidade;
	}

	public void setQuantidade(int quantidade) {
		this.quantidade = quantidade;
	}

	public Prato getPrato() {
		return prato;
	}

	public void setPrato(Prato prato) {
		this.prato = prato;
	}

	public Pedido getPedido() {
		return pedido;
	}

	public void setPedido(Pedido pedido) {
		this.pedido = pedido;
	}


	public Double getPrecoRegistrado() {
		return precoRegistrado;
	}

	public void setPrecoRegistrado(Double precoRegistrado) {
		this.precoRegistrado = precoRegistrado;
	}
}
