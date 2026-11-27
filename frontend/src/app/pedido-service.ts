import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { DadosEntrega, PedidoDetalhe, PedidoPublico, PedidoResumo, PedidoStatus } from './pedido';

@Injectable({
  providedIn: 'root',
})
export class PedidoService {
  private readonly url = '/api/pedido';
  private readonly http = inject(HttpClient);

  getAllPedidos(): Observable<PedidoResumo[]> {
    return this.http.get<PedidoResumo[]>(this.url);
  }

  getPedidoById(id: number): Observable<PedidoDetalhe> {
    return this.http.get<PedidoDetalhe>(`${this.url}/${id}`);
  }

  createPedido(pedido: { clienteId: number; itens: { pratoId: number; quantidade: number }[] }): Observable<PedidoDetalhe> {
    return this.http.post<PedidoDetalhe>(this.url, pedido);
  }

  criarVisitante(pedido: {
    identificadorEnvio: string;
    entrega: DadosEntrega;
    itens: { pratoId: number; quantidade: number }[];
  }): Observable<PedidoPublico> {
    return this.http.post<PedidoPublico>(`${this.url}/visitante`, pedido);
  }

  acompanhar(codigo: string): Observable<PedidoPublico> {
    return this.http.get<PedidoPublico>(`${this.url}/acompanhar/${encodeURIComponent(codigo)}`);
  }

  atualizarStatus(id: number, status: PedidoStatus): Observable<PedidoDetalhe> {
    return this.http.put<PedidoDetalhe>(`${this.url}/${id}/status`, { status });
  }

  deletePedido(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
