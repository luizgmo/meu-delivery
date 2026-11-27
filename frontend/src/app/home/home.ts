import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Cardapio } from '../cardapio/cardapio';
import { SessaoService } from '../sessao-service';

@Component({
  selector: 'app-home',
  imports: [RouterLink, Cardapio],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  protected readonly sessao = inject(SessaoService);
}
