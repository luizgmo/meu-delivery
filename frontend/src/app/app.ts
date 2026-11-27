import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { SessaoService } from './sessao-service';
import { CarrinhoService } from './carrinho-service';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private readonly router = inject(Router);
  protected readonly sessao = inject(SessaoService);
  protected readonly carrinho = inject(CarrinhoService);
  protected readonly erroSessao = signal(false);

  constructor() {
    this.sessao.consultar().subscribe({ error: () => undefined });
  }

  protected sair(): void {
    this.erroSessao.set(false);
    this.sessao.sair().subscribe({
      next: () => void this.router.navigate(['/']),
      error: () => this.erroSessao.set(true),
    });
  }
}
