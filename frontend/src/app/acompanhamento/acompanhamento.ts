import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';

import { etapasPedido, PedidoPublico, PedidoStatus } from '../pedido';
import { PedidoService } from '../pedido-service';

@Component({
  selector: 'app-acompanhamento',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './acompanhamento.html',
  styleUrl: './acompanhamento.css',
})
export class Acompanhamento {
  protected readonly pedido = signal<PedidoPublico | null>(null);
  protected readonly erro = signal('');
  protected readonly etapas = Object.keys(etapasPedido) as PedidoStatus[];
  protected readonly rotulos = etapasPedido;

  constructor() {
    const pedidos = inject(PedidoService);
    inject(ActivatedRoute).paramMap.pipe(
      switchMap((params) => {
        this.erro.set('');
        this.pedido.set(null);
        return pedidos.acompanhar(params.get('codigo') ?? '').pipe(
          catchError((erro) => {
            this.erro.set(erro.status === 404 ? 'Pedido não encontrado' : 'Não foi possível consultar o pedido.');
            return of(null);
          }),
        );
      }),
      takeUntilDestroyed(),
    ).subscribe((pedido) => this.pedido.set(pedido));
  }
}
