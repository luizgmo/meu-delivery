export interface PedidoItem {
  id: number;
  pratoId: number;
  descricao: string;
  quantidade: number;
  precoUnitario: number;
  subtotal: number;
}

export interface PedidoResumo {
  id: number;
  dataCriacao: string;
  clienteId: number;
  clienteNome: string;
  total: number;
  quantidadeItens: number;
  status: PedidoStatus | null;
}

export interface PedidoDetalhe extends PedidoResumo {
  entrega: DadosEntrega | null;
  codigoAcompanhamento: string | null;
  itens: PedidoItem[];
}

export const etapasPedido = {
  RECEBIDO: 'Recebido',
  EM_PREPARO: 'Em preparo',
  SAIU_PARA_ENTREGA: 'Saiu para entrega',
  ENTREGUE: 'Entregue',
} as const;

export type PedidoStatus = keyof typeof etapasPedido;

export interface DadosEntrega {
  nome: string;
  telefone: string;
  cep: string;
  logradouro: string;
  numero: string;
  bairro: string;
  cidade: string;
  uf: string;
  complemento: string;
}

export interface PedidoPublico {
  status: PedidoStatus;
  codigoAcompanhamento: string;
  id: number;
  dataCriacao: string;
  total: number;
  itens: PedidoItem[];
}
