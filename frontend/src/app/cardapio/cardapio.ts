import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CarrinhoService } from '../carrinho-service';
import { DishPhoto } from '../dish-photo/dish-photo';
import { Prato } from '../prato';
import { PratoService } from '../prato-service';

@Component({
  selector: 'app-cardapio',
  imports: [CurrencyPipe, RouterLink, DishPhoto],
  templateUrl: './cardapio.html',
  styleUrl: '../dish-list/dish-list.css',
})
export class Cardapio {
  protected readonly carrinho = inject(CarrinhoService);
  protected readonly pratos = signal<Prato[] | null>(null);
  protected readonly erro = signal(false);

  constructor() {
    inject(PratoService).getCardapio().subscribe({
      next: (pratos) => this.pratos.set(pratos),
      error: () => this.erro.set(true),
    });
  }
}
