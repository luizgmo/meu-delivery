package edu.ifsp.delivery.modelo;

public enum PedidoStatus {
	RECEBIDO,
	EM_PREPARO,
	SAIU_PARA_ENTREGA,
	ENTREGUE;

	public PedidoStatus proximo() {
		return switch (this) {
			case RECEBIDO -> EM_PREPARO;
			case EM_PREPARO -> SAIU_PARA_ENTREGA;
			case SAIU_PARA_ENTREGA -> ENTREGUE;
			case ENTREGUE -> null;
		};
	}
}
