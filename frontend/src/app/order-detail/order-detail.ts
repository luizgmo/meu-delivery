import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { finalize } from 'rxjs';

import { etapasPedido, PedidoDetalhe, PedidoStatus } from '../pedido';
import { PedidoService } from '../pedido-service';

@Component({
  selector: 'app-order-detail',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  templateUrl: './order-detail.html',
  styleUrl: './order-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrderDetail {
  private readonly pedidoService = inject(PedidoService);
  private readonly route = inject(ActivatedRoute);
  private readonly id = Number(this.route.snapshot.paramMap.get('id'));

  protected readonly pedido = signal<PedidoDetalhe | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly rotulos = etapasPedido;
  protected readonly salvando = signal(false);
  protected readonly erroStatus = signal('');
  protected readonly proximoStatus = computed(() => {
    const status = this.pedido()?.status;
    const etapas = Object.keys(etapasPedido) as PedidoStatus[];
    return status ? etapas[etapas.indexOf(status) + 1] : undefined;
  });

  protected avancar(status: PedidoStatus): void {
    if (this.salvando()) return;
    this.salvando.set(true);
    this.erroStatus.set('');
    this.pedidoService.atualizarStatus(this.id, status)
      .pipe(finalize(() => this.salvando.set(false)))
      .subscribe({
        next: (pedido) => this.pedido.set(pedido),
        error: () => this.erroStatus.set('Não foi possível atualizar o status. Atualize a página e tente novamente.'),
      });
  }

  constructor() {
    if (!this.id) {
      this.loading.set(false);
      this.error.set('Pedido não encontrado.');
      return;
    }

    this.pedidoService.getPedidoById(this.id).subscribe({
      next: (pedido) => {
        this.pedido.set(pedido);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Não foi possível carregar o pedido.');
        this.loading.set(false);
      },
    });
  }
}
